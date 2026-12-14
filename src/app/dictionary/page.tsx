import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DictionarySearch } from "@/components/DictionarySearch";
import { wordHref } from "@/lib/dictionary-links";
import { Card } from "@/components/ui";
import { dictionaryStats } from "@/lib/server/dictionary";

export const metadata: Metadata = { title: "English dictionary" };

const TRY = ["ubiquitous", "mitigate", "schedule", "tomato", "nevertheless", "run", "sustainable", "biodiversity", "phenomenon", "advocate"];

export default async function DictionaryPage({ searchParams }: PageProps<"/dictionary">) {
  const { q } = await searchParams;
  if (typeof q === "string" && q.trim()) redirect(wordHref(q));
  const words = await dictionaryStats();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-center text-3xl font-bold text-slate-900">English dictionary</h1>
      <p className="mx-auto mb-8 mt-2 max-w-xl text-center text-slate-600">
        {words.toLocaleString("en-GB")} words with meanings, examples, synonyms, antonyms and British and American pronunciation.
      </p>
      <DictionarySearch autoFocus size="lg" />
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {TRY.map((w) => (
          <Link key={w} href={wordHref(w)} className="rounded-full bg-white px-3 py-1 text-sm text-slate-700 ring-1 ring-slate-200 hover:bg-indigo-50 hover:text-indigo-700">
            {w}
          </Link>
        ))}
      </div>
      <Card className="mt-10 text-sm text-slate-600">
        <p>
          Data: <a href="https://en-word.net" className="text-indigo-600">Open English WordNet</a> 2026 (CC BY 4.0). Grammar words such as &ldquo;the&rdquo; or &ldquo;of&rdquo;, which WordNet does not cover, come from Wiktionary through{" "}
          <a href="https://dictionaryapi.dev" className="text-indigo-600">dictionaryapi.dev</a> (CC BY-SA).
        </p>
      </Card>
    </div>
  );
}
