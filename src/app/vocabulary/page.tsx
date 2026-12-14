import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getUser } from "@/lib/server/auth";
import { PageTitle } from "@/components/ui";
import { VocabBrowser } from "@/components/VocabBrowser";

export const metadata: Metadata = { title: "Vocabulary and dictionary" };

export default async function VocabularyPage({ searchParams }: PageProps<"/vocabulary">) {
  const { topic } = await searchParams;
  const user = await getUser();
  const [words, saved] = await Promise.all([
    db.select().from(schema.vocabWords).orderBy(asc(schema.vocabWords.topic), asc(schema.vocabWords.word)),
    user ? db.select({ id: schema.savedWords.wordId }).from(schema.savedWords).where(eq(schema.savedWords.userId, user.id)) : Promise.resolve([]),
  ]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title="Vocabulary and dictionary" subtitle="Topic words that come up again and again in IELTS, with examples and synonyms for paraphrasing. Look up any other word in the dictionary." />
      <VocabBrowser words={words} savedIds={saved.map((s) => s.id)} signedIn={Boolean(user)} initialTopic={typeof topic === "string" ? topic : undefined} />
    </div>
  );
}
