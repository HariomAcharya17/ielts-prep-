// Imports a full English dictionary into Neon from Open English WordNet 2026
// (CC BY 4.0, https://en-word.net): about 128,000 headwords, 185,000 senses and
// 107,000 meanings, with definitions, examples, synonyms, antonyms, irregular
// forms and British/American IPA pronunciations.
//
// Run with: npm run db:import-dictionary   (replaces the dictionary tables each time)
import { unzipSync, strFromU8 } from "fflate";
import { sql } from "drizzle-orm";
import { connect } from "../src/db/connect";
import { dictEntries, dictForms, dictSenses, dictSynsets } from "../src/db/schema";

const URL = "https://github.com/globalwordnet/english-wordnet/releases/download/2026-edition/english-wordnet-2026-json.zip";
const BATCH = 1000;

type Example = string | { text?: string };
interface Synset {
  definition: string[];
  example?: Example[];
  members: string[];
  partOfSpeech: string;
}
interface Sense {
  id: string;
  synset: string;
  sent?: string[];
  antonym?: string[];
}
interface PosEntry {
  sense: Sense[];
  pronunciation?: { value: string; variety?: string }[];
  form?: string[];
}

const POS: Record<string, string> = { n: "noun", v: "verb", a: "adjective", s: "adjective", r: "adverb" };
const exampleText = (e: Example) => (typeof e === "string" ? e : (e.text ?? "")).trim();
/** "good%3:00:01::" -> "good"; underscores in sense keys stand for spaces. */
const lemmaOfSense = (id: string) => id.split("%")[0].replace(/_/g, " ");

console.log("Downloading Open English WordNet…");
const res = await fetch(URL);
if (!res.ok) throw new Error(`Download failed: ${res.status}`);
const files = unzipSync(new Uint8Array(await res.arrayBuffer()));
const json = <T,>(name: string) => JSON.parse(strFromU8(files[name])) as T;
const names = Object.keys(files).filter((n) => n.endsWith(".json"));

const synsets = new Map<string, Synset & { category: string }>();
for (const name of names) {
  const base = name.split("/").pop()!;
  if (!/^(noun|verb|adj|adv)\./.test(base)) continue;
  const category = base.replace(/\.json$/, "");
  for (const [id, s] of Object.entries(json<Record<string, Synset>>(name))) synsets.set(id, { ...s, category });
}
const entries: [string, Record<string, PosEntry>][] = names
  .filter((n) => /entries-[^/]+\.json$/.test(n))
  .flatMap((n) => Object.entries(json<Record<string, Record<string, PosEntry>>>(n)));
console.log(`Parsed ${entries.length} headwords and ${synsets.size} meanings.`);

const { db, close } = connect(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
await db.execute(sql`TRUNCATE dict_forms, dict_senses, dict_entries, dict_synsets RESTART IDENTITY`);

async function inBatches<T>(rows: T[], insert: (batch: T[]) => Promise<unknown>, label: string) {
  for (let i = 0; i < rows.length; i += BATCH) {
    await insert(rows.slice(i, i + BATCH));
    process.stdout.write(`\r${label}: ${Math.min(i + BATCH, rows.length)} / ${rows.length}`);
  }
  process.stdout.write("\n");
}

await inBatches(
  [...synsets].map(([id, s]) => ({
    id,
    pos: POS[s.partOfSpeech] ?? s.partOfSpeech,
    category: s.category,
    definition: s.definition.join("; "),
    examples: (s.example ?? []).map(exampleText).filter(Boolean),
    members: s.members,
  })),
  (b) => db.insert(dictSynsets).values(b),
  "meanings",
);

const entryRows = entries.map(([lemma, byPos]) => {
  const prons = new Map<string, { pos: string; ipa: string; variety?: string }>();
  const forms = new Set<string>();
  for (const [p, e] of Object.entries(byPos)) {
    for (const pr of e.pronunciation ?? []) {
      const row = { pos: POS[p] ?? p, ipa: pr.value, ...(pr.variety ? { variety: pr.variety } : {}) };
      prons.set(`${row.pos}|${row.ipa}|${row.variety ?? ""}`, row);
    }
    for (const f of e.form ?? []) forms.add(f);
  }
  return { lemma, lower: lemma.toLowerCase(), pronunciations: [...prons.values()], forms: [...forms] };
});
const ids = new Map<string, number>();
await inBatches(
  entryRows,
  async (b) => {
    for (const r of await db.insert(dictEntries).values(b).returning({ id: dictEntries.id, lemma: dictEntries.lemma })) ids.set(r.lemma, r.id);
  },
  "headwords",
);

const senseRows: (typeof dictSenses.$inferInsert)[] = [];
const formRows: (typeof dictForms.$inferInsert)[] = [];
for (const [lemma, byPos] of entries) {
  const entryId = ids.get(lemma)!;
  let ord = 0;
  for (const [p, e] of Object.entries(byPos)) {
    for (const s of e.sense) {
      if (!synsets.has(s.synset)) continue;
      senseRows.push({
        entryId,
        synsetId: s.synset,
        pos: POS[p] ?? p,
        ord: ord++,
        examples: (s.sent ?? []).map((x) => x.trim()).filter(Boolean),
        antonyms: [...new Set((s.antonym ?? []).map(lemmaOfSense))],
      });
    }
    for (const f of new Set(e.form ?? [])) formRows.push({ form: f.toLowerCase(), entryId });
  }
}
await inBatches(senseRows, (b) => db.insert(dictSenses).values(b), "senses");
await inBatches(formRows, (b) => db.insert(dictForms).values(b).onConflictDoNothing(), "forms");

await db.execute(sql`ANALYZE dict_entries, dict_senses, dict_synsets, dict_forms`);
console.log("Dictionary imported.");
await close();
