import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { Card, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Grammar" };

export default async function GrammarPage() {
  const topics = await db
    .select({ slug: schema.grammarTopics.slug, title: schema.grammarTopics.title, level: schema.grammarTopics.level, summary: schema.grammarTopics.summary, ieltsUse: schema.grammarTopics.ieltsUse })
    .from(schema.grammarTopics)
    .orderBy(asc(schema.grammarTopics.sort));
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <PageTitle title="Grammar for IELTS" subtitle="Short lessons on what examiners reward under Grammatical Range and Accuracy. Each ends with a quick quiz." />
      <div className="grid gap-4 sm:grid-cols-2">
        {topics.map((t) => (
          <Link key={t.slug} href={`/grammar/${t.slug}`} className="group">
            <Card className="h-full transition group-hover:border-indigo-300">
              <div className="mb-1 flex items-center justify-between">
                <h2 className="font-semibold text-slate-900">{t.title}</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">{t.level}</span>
              </div>
              <p className="text-sm text-slate-600">{t.summary}</p>
              <p className="mt-2 text-xs text-indigo-700">{t.ieltsUse}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
