import "server-only";
import { asc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";

export interface DictSense {
  definition: string;
  examples: string[];
  synonyms: string[];
  antonyms: string[];
  category: string;
}
export interface DictEntry {
  lemma: string;
  pronunciations: { pos: string; ipa: string; variety?: string }[];
  forms: string[];
  /** Senses grouped by part of speech, in dictionary order. */
  groups: { pos: string; senses: DictSense[] }[];
  source: "wordnet" | "wiktionary";
}

export const normaliseTerm = (s: string) =>
  s
    .normalize("NFKC")
    .replace(/[‘’]/g, "'")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .slice(0, 80);

/** Base forms a regular inflection could come from: "studies" -> "study", "stopped" -> "stop". */
export function baseCandidates(w: string): string[] {
  const out = new Set<string>();
  const add = (s: string) => s.length > 1 && s !== w && out.add(s);
  if (w.endsWith("ies")) add(w.slice(0, -3) + "y");
  if (w.endsWith("es")) add(w.slice(0, -2));
  if (w.endsWith("s") && !w.endsWith("ss")) add(w.slice(0, -1));
  if (w.endsWith("ied")) add(w.slice(0, -3) + "y");
  if (w.endsWith("ed")) {
    add(w.slice(0, -2));
    add(w.slice(0, -1));
    if (/([b-df-hj-np-tv-z])\1ed$/.test(w)) add(w.slice(0, -3));
  }
  if (w.endsWith("ing")) {
    add(w.slice(0, -3));
    add(w.slice(0, -3) + "e");
    if (/([b-df-hj-np-tv-z])\1ing$/.test(w)) add(w.slice(0, -4));
  }
  if (w.endsWith("ier") || w.endsWith("iest")) add(w.replace(/i(er|est)$/, "y"));
  if (w.endsWith("er")) add(w.slice(0, -2));
  if (w.endsWith("est")) add(w.slice(0, -3));
  if (w.endsWith("ly")) add(w.slice(0, -2));
  return [...out];
}

async function loadEntries(ids: number[]): Promise<DictEntry[]> {
  if (!ids.length) return [];
  const [entries, senses] = await Promise.all([
    db.select().from(schema.dictEntries).where(inArray(schema.dictEntries.id, ids)),
    db
      .select({
        entryId: schema.dictSenses.entryId,
        pos: schema.dictSenses.pos,
        examples: schema.dictSenses.examples,
        antonyms: schema.dictSenses.antonyms,
        definition: schema.dictSynsets.definition,
        synsetExamples: schema.dictSynsets.examples,
        members: schema.dictSynsets.members,
        category: schema.dictSynsets.category,
      })
      .from(schema.dictSenses)
      .innerJoin(schema.dictSynsets, eq(schema.dictSynsets.id, schema.dictSenses.synsetId))
      .where(inArray(schema.dictSenses.entryId, ids))
      .orderBy(asc(schema.dictSenses.entryId), asc(schema.dictSenses.ord)),
  ]);
  return ids
    .map((id) => entries.find((e) => e.id === id))
    .filter((e): e is NonNullable<typeof e> => Boolean(e))
    .map((e) => {
      const groups: DictEntry["groups"] = [];
      for (const s of senses.filter((x) => x.entryId === e.id)) {
        let g = groups.find((x) => x.pos === s.pos);
        if (!g) groups.push((g = { pos: s.pos, senses: [] }));
        g.senses.push({
          definition: s.definition,
          examples: [...new Set([...s.examples, ...s.synsetExamples])],
          synonyms: s.members.filter((m) => m.toLowerCase() !== e.lower),
          antonyms: s.antonyms,
          category: s.category.split(".")[1] ?? s.category,
        });
      }
      // WordNet lists nouns first; show the part of speech with the most senses first instead (run: verb).
      groups.sort((a, b) => b.senses.length - a.senses.length);
      return { lemma: e.lemma, pronunciations: e.pronunciations, forms: e.forms, groups, source: "wordnet" as const };
    });
}

async function idsFor(lowers: string[]): Promise<number[]> {
  if (!lowers.length) return [];
  const rows = await db.select({ id: schema.dictEntries.id, lower: schema.dictEntries.lower }).from(schema.dictEntries).where(inArray(schema.dictEntries.lower, lowers));
  // Keep the order of `lowers`: exact word first, then candidates.
  return lowers.flatMap((l) => rows.filter((r) => r.lower === l).map((r) => r.id));
}

/**
 * Finds a word: exact headword, then irregular forms (ran -> run), then regular
 * inflections (studies -> study). Words WordNet does not cover, such as "the" or
 * "of", fall back to the free Wiktionary-based Dictionary API.
 */
export async function lookup(term: string): Promise<{ entries: DictEntry[]; via?: string }> {
  const w = normaliseTerm(term);
  if (!w) return { entries: [] };
  let ids = await idsFor([w]);
  if (ids.length) {
    const found = await loadEntries(ids);
    // Only a capitalised match, such as "IT" for "it": the everyday word is missing, so add it from Wiktionary first.
    if (!found.some((e) => e.lemma === w)) {
      const wiki = await wiktionary(w);
      if (wiki) return { entries: [wiki, ...found] };
    }
    return { entries: found };
  }

  const forms = await db.select({ id: schema.dictForms.entryId }).from(schema.dictForms).where(eq(schema.dictForms.form, w));
  if (forms.length) return { entries: await loadEntries(forms.map((f) => f.id)), via: w };

  ids = await idsFor(baseCandidates(w));
  if (ids.length) return { entries: await loadEntries(ids.slice(0, 3)), via: w };

  const wiki = await wiktionary(w);
  return { entries: wiki ? [wiki] : [] };
}

// Grammar words first, so "the" opens with its article meaning.
const POS_ORDER = ["article", "determiner", "pronoun", "preposition", "conjunction", "noun", "verb", "adjective", "adverb", "interjection"];
const posRank = (p: string) => (POS_ORDER.includes(p) ? POS_ORDER.indexOf(p) : POS_ORDER.length);
const KAIKKI_POS: Record<string, string> = {
  adj: "adjective", adv: "adverb", prep: "preposition", pron: "pronoun", conj: "conjunction", det: "determiner",
  intj: "interjection", num: "numeral", name: "proper noun", prep_phrase: "phrase", contraction: "contraction",
};
// Senses a learner does not need.
const SKIP_TAGS = new Set(["obsolete", "archaic", "dialectal", "rare", "alt-of", "form-of", "misspelling", "nonstandard", "pronunciation-spelling", "dated", "historical"]);

interface KaikkiLine {
  word: string;
  pos: string;
  senses?: { glosses?: string[]; tags?: string[]; examples?: { text?: string }[]; synonyms?: { word: string }[]; antonyms?: { word: string }[] }[];
  sounds?: { ipa?: string; tags?: string[] }[];
}

/**
 * Words WordNet leaves out (articles, pronouns, prepositions and other grammar
 * words, plus newer words) come from the English Wiktionary extract at kaikki.org
 * (CC BY-SA).
 */
async function wiktionary(w: string): Promise<DictEntry | null> {
  if (!/^[a-z][a-z'-]{0,39}$/.test(w)) return null;
  const path = `${w[0]}/${w.slice(0, 2)}/${w}`;
  try {
    const res = await fetch(`https://kaikki.org/dictionary/English/meaning/${path}.jsonl`, { signal: AbortSignal.timeout(6000), next: { revalidate: 604_800 } });
    if (!res.ok) return null;
    const lines = (await res.text())
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l) as KaikkiLine);
    if (!lines.length) return null;
    const groups = new Map<string, DictSense[]>();
    const prons = new Map<string, { pos: string; ipa: string; variety?: string }>();
    for (const l of lines) {
      const pos = KAIKKI_POS[l.pos] ?? l.pos;
      const list = groups.get(pos) ?? [];
      for (const s of l.senses ?? []) {
        // Sub-senses continue their parent ("...because it has already been mentioned"), so join them.
        const last = s.glosses?.at(-1);
        const gloss = last?.startsWith("...") && s.glosses!.length > 1 ? `${s.glosses![0].replace(/[:.,;]\s*$/, "")} ${last.slice(3)}` : last;
        if (!gloss || s.tags?.some((t) => SKIP_TAGS.has(t))) continue;
        list.push({
          definition: gloss,
          examples: (s.examples ?? []).map((e) => e.text ?? "").filter((t) => t && t.length < 200).slice(0, 2),
          synonyms: (s.synonyms ?? []).map((x) => x.word).slice(0, 8),
          antonyms: (s.antonyms ?? []).map((x) => x.word).slice(0, 6),
          category: "",
        });
      }
      if (list.length) groups.set(pos, list);
      for (const snd of l.sounds ?? []) {
        if (!snd.ipa) continue;
        const tags = snd.tags ?? [];
        const variety = tags.some((t) => t === "Received-Pronunciation" || t === "UK") ? "GB" : tags.some((t) => t === "US" || t === "General-American") ? "US" : undefined;
        if (!variety) continue;
        const ipa = snd.ipa.replace(/^[/[]|[/\]]$/g, "");
        if (![...prons.values()].some((p) => p.variety === variety)) prons.set(variety, { pos: "", ipa, variety });
      }
    }
    if (!groups.size) return null;
    return {
      lemma: lines[0].word,
      pronunciations: [...prons.values()],
      forms: [],
      groups: [...groups]
        .map(([pos, senses]) => ({ pos, senses: senses.slice(0, 8) }))
        .sort((a, b) => b.senses.length - a.senses.length || posRank(a.pos) - posRank(b.pos)),
      source: "wiktionary",
    };
  } catch {
    return null;
  }
}

/** Headwords starting with `prefix`, shortest first, for autocomplete. */
export async function suggest(prefix: string, limit = 8): Promise<string[]> {
  const p = normaliseTerm(prefix);
  if (!p) return [];
  const escaped = p.replace(/[\\%_]/g, (c) => `\\${c}`);
  const rows = await db
    .select({ lemma: schema.dictEntries.lemma })
    .from(schema.dictEntries)
    .where(sql`${schema.dictEntries.lower} like ${escaped + "%"}`)
    .orderBy(sql`length(${schema.dictEntries.lower})`, asc(schema.dictEntries.lower))
    .limit(limit);
  return rows.map((r) => r.lemma);
}

const sortedLetters = (x: SQL | typeof schema.dictEntries.lower) => sql`array_to_string(array(select unnest(string_to_array(${x}, null)) order by 1), '')`;

/**
 * Spelling suggestions for a word that was not found: close edit distance first
 * (recieve -> receive), then trigram similarity for longer differences.
 */
export async function similar(term: string, limit = 8): Promise<string[]> {
  const w = normaliseTerm(term);
  if (w.length < 3) return [];
  const lower = schema.dictEntries.lower;
  const [close, fuzzy] = await Promise.all([
    db
      .select({ lemma: schema.dictEntries.lemma })
      .from(schema.dictEntries)
      .where(sql`left(${lower}, 1) = left(${w}, 1) and abs(length(${lower}) - ${w.length}) <= 2 and levenshtein(${lower}, ${w}) <= 2`)
      // Swapped letters (same letters, different order) and words that sound the same rank first.
      .orderBy(
        sql`levenshtein(${lower}, ${w})
          - case when ${sortedLetters(lower)} = ${sortedLetters(sql`${w}`)} then 1.5 else 0 end
          - case when dmetaphone(${lower}) = dmetaphone(${w}) then 0.5 else 0 end`,
        sql`similarity(${lower}, ${w}) desc`,
      )
      .limit(limit),
    db
      .select({ lemma: schema.dictEntries.lemma })
      .from(schema.dictEntries)
      .where(sql`${lower} % ${w}`)
      .orderBy(sql`similarity(${lower}, ${w}) desc`, sql`length(${lower})`)
      .limit(limit),
  ]);
  return [...new Set([...close, ...fuzzy].map((r) => r.lemma))].slice(0, limit);
}

export async function dictionaryStats() {
  const [r] = await db.select({ words: sql<number>`count(*)::int` }).from(schema.dictEntries);
  return r.words;
}
