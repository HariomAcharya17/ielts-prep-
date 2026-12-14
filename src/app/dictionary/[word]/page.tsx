import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { lookup, similar, type DictEntry } from "@/lib/server/dictionary";
import { DictionarySearch } from "@/components/DictionarySearch";
import { wordHref } from "@/lib/dictionary-links";
import { PronounceButton } from "@/components/PronounceButton";
import { Card } from "@/components/ui";

const decode = (w: string) => {
  try {
    return decodeURIComponent(w);
  } catch {
    return w;
  }
};

export async function generateMetadata({ params }: PageProps<"/dictionary/[word]">): Promise<Metadata> {
  const w = decode((await params).word);
  return { title: `${w}: meaning, pronunciation and synonyms` };
}

export default async function WordPage({ params }: PageProps<"/dictionary/[word]">) {
  const term = decode((await params).word);
  const { entries, via } = await lookup(term);
  const [suggestions, ielts] = await Promise.all([
    entries.length ? Promise.resolve([]) : similar(term),
    entries.length ? db.select().from(schema.vocabWords).where(eq(schema.vocabWords.word, entries[0].lemma.toLowerCase())).limit(1) : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-8">
        <DictionarySearch defaultValue={term} />
      </div>
      {!entries.length ? (
        <Card>
          <h1 className="text-xl font-bold text-slate-900">No entry for &ldquo;{term}&rdquo;</h1>
          {suggestions.length > 0 ? (
            <>
              <p className="mt-2 text-slate-600">Did you mean:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <Link key={s} href={wordHref(s)} className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-100">{s}</Link>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-2 text-slate-600">Check the spelling, or try the base form of the word.</p>
          )}
        </Card>
      ) : (
        <div className="space-y-8">
          {via && <p className="text-sm text-slate-500">&ldquo;{via}&rdquo; is a form of the word{entries.length > 1 ? "s" : ""} below.</p>}
          {ielts[0] && (
            <p className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-900">
              <strong>IELTS word ({ielts[0].topic}, {ielts[0].level}).</strong> {ielts[0].example}{" "}
              <Link href={`/vocabulary?topic=${encodeURIComponent(ielts[0].topic)}`} className="font-semibold underline">More {ielts[0].topic.toLowerCase()} words</Link>
            </p>
          )}
          {entries.map((e) => <Entry key={e.lemma} entry={e} />)}
        </div>
      )}
    </div>
  );
}

function Entry({ entry }: { entry: DictEntry }) {
  // One line per accent: GB, US, or both when they agree.
  const prons = [...new Map(entry.pronunciations.filter((p) => !p.variety || p.variety === "GB" || p.variety === "US").map((p) => [`${p.variety ?? ""}|${p.ipa}`, p])).values()];
  const label = (v?: string) => (v === "GB" ? "UK" : v === "US" ? "US" : "UK & US");
  return (
    <article>
      <h1 className="text-4xl font-bold tracking-tight text-slate-900">{entry.lemma}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {prons.slice(0, 4).map((p) => (
          <span key={`${p.variety}${p.ipa}`} className="font-mono text-slate-700">
            <span className="mr-1 font-sans text-xs font-semibold text-slate-500">{label(p.variety)}</span>/{p.ipa}/
          </span>
        ))}
        <PronounceButton text={entry.lemma} lang="en-GB" label="British" />
        <PronounceButton text={entry.lemma} lang="en-US" label="American" />
      </div>
      {entry.forms.length > 0 && (
        <p className="mt-2 text-sm text-slate-600">
          Forms: <span className="font-medium text-slate-800">{entry.forms.join(", ")}</span>
        </p>
      )}

      {entry.groups.map((g) => (
        <section key={g.pos} className="mt-8">
          <h2 className="mb-3 border-b border-slate-200 pb-1 text-lg font-semibold italic text-indigo-700">{g.pos}</h2>
          <ol className="space-y-5">
            {g.senses.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{i + 1}</span>
                <div>
                  <p className="text-slate-900">
                    {s.category && <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">{s.category}</span>}
                    {s.definition}
                  </p>
                  {s.examples.slice(0, 3).map((x) => (
                    <p key={x} className="mt-1 text-sm italic text-slate-600">&ldquo;{x}&rdquo;</p>
                  ))}
                  {s.synonyms.length > 0 && <WordLinks label="Synonyms" words={s.synonyms} />}
                  {s.antonyms.length > 0 && <WordLinks label="Opposite" words={s.antonyms} />}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <p className="mt-8 text-xs text-slate-400">
        Source: {entry.source === "wordnet" ? "Open English WordNet 2026 (CC BY 4.0)" : "Wiktionary via dictionaryapi.dev (CC BY-SA)"}
      </p>
    </article>
  );
}

function WordLinks({ label, words }: { label: string; words: string[] }) {
  return (
    <p className="mt-1.5 text-sm text-slate-600">
      <span className="mr-1 font-semibold">{label}:</span>
      {words.slice(0, 10).map((w, i) => (
        <span key={w}>
          {i > 0 && ", "}
          <Link href={wordHref(w)} className="text-indigo-600 hover:underline">{w}</Link>
        </span>
      ))}
    </p>
  );
}
