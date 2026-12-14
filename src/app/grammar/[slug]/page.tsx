import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Check, X } from "lucide-react";
import { db, schema } from "@/db";
import { Card } from "@/components/ui";
import { GrammarQuiz } from "@/components/GrammarQuiz";

async function load(slug: string) {
  const [t] = await db.select().from(schema.grammarTopics).where(eq(schema.grammarTopics.slug, slug)).limit(1);
  return t;
}

export async function generateMetadata({ params }: PageProps<"/grammar/[slug]">): Promise<Metadata> {
  return { title: (await load((await params).slug))?.title ?? "Grammar" };
}

export default async function GrammarTopic({ params }: PageProps<"/grammar/[slug]">) {
  const t = await load((await params).slug);
  if (!t) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/grammar" className="text-sm text-indigo-600">← All grammar lessons</Link>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">{t.title}</h1>
      <p className="mt-1 text-slate-600">{t.summary}</p>
      <p className="mt-3 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-900"><strong>In IELTS:</strong> {t.ieltsUse}</p>
      <ul className="mt-6 list-disc space-y-2 pl-5 text-slate-800">{t.body.map((b) => <li key={b}>{b}</li>)}</ul>
      <h2 className="mb-3 mt-8 text-lg font-bold text-slate-900">Examples</h2>
      <div className="space-y-3">
        {t.examples.map((e, i) => (
          <Card key={i} className="p-4">
            <p className="flex items-start gap-2 text-emerald-800"><Check className="mt-0.5 h-4 w-4 shrink-0" aria-label="correct" /> {e.right}</p>
            {e.wrong && <p className="mt-1 flex items-start gap-2 text-rose-700 line-through decoration-rose-300"><X className="mt-0.5 h-4 w-4 shrink-0" aria-label="incorrect" /> {e.wrong}</p>}
            {e.note && <p className="mt-1 text-sm text-slate-500">{e.note}</p>}
          </Card>
        ))}
      </div>
      <h2 className="mb-3 mt-8 text-lg font-bold text-slate-900">Quick quiz</h2>
      <GrammarQuiz quiz={t.quiz} />
    </div>
  );
}
