import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { Check, X, Bot } from "lucide-react";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/server/auth";
import { BandPill, Card, LinkButton, ModuleBadge } from "@/components/ui";
import { QTYPE_LABELS, SKILL_LABELS } from "@/lib/server/coach";
import type { AttemptFeedback } from "@/content/types";

export const metadata: Metadata = { title: "Results" };

const UUID = /^[0-9a-f-]{36}$/i;

export default async function ResultsPage({ params }: PageProps<"/results/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/results/${id}`);
  if (!UUID.test(id)) notFound();
  const [row] = await db
    .select({ attempt: schema.attempts, test: schema.tests })
    .from(schema.attempts)
    .innerJoin(schema.tests, eq(schema.tests.id, schema.attempts.testId))
    .where(and(eq(schema.attempts.id, id), eq(schema.attempts.userId, user.id)))
    .limit(1);
  if (!row) notFound();
  const { attempt, test } = row;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <BandPill band={attempt.band} size="lg" />
        <div className="flex-1">
          <div className="mb-1 flex items-center gap-2">
            <ModuleBadge module={attempt.module} />
            <span className="text-sm text-slate-500">{attempt.submittedAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{test.title}</h1>
          {attempt.rawScore != null && (
            <p className="text-slate-600">
              {attempt.rawScore} / {attempt.maxScore} correct · estimated band {attempt.band?.toFixed(1)}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <LinkButton href={`/tests/${test.slug}`} variant="secondary">Retake</LinkButton>
          <LinkButton href="/coach"><Bot className="h-4 w-4" aria-hidden /> Ask the AI coach</LinkButton>
        </div>
      </div>

      {attempt.module === "reading" || attempt.module === "listening" ? (
        <ObjectiveReview attemptId={attempt.id} testId={test.id} content={test.content} />
      ) : (
        <Feedback feedback={attempt.feedback} criteria={attempt.criteria} answers={attempt.answers} module={attempt.module} />
      )}
    </div>
  );
}

async function ObjectiveReview({ attemptId, testId, content }: { attemptId: string; testId: string; content: typeof schema.tests.$inferSelect.content }) {
  const [items, keys] = await Promise.all([
    db.select().from(schema.attemptItems).where(eq(schema.attemptItems.attemptId, attemptId)),
    db.select().from(schema.questions).where(eq(schema.questions.testId, testId)).orderBy(asc(schema.questions.number)),
  ]);
  const byQ = new Map(items.map((i) => [i.questionId, i]));
  const prompts = new Map<number, string>();
  if (content.module === "reading" || content.module === "listening") {
    for (const s of content.sections) for (const g of s.groups) for (const q of g.questions) prompts.set(q.n, q.prompt);
  }

  // Accuracy per question type for this attempt.
  const types = new Map<string, { c: number; t: number }>();
  for (const k of keys) {
    const it = byQ.get(k.id);
    const v = types.get(k.qtype) ?? { c: 0, t: 0 };
    v.t++;
    if (it?.correct) v.c++;
    types.set(k.qtype, v);
  }

  return (
    <>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[...types].map(([t, v]) => (
          <Card key={t} className="p-4">
            <p className="text-sm text-slate-600">{QTYPE_LABELS[t] ?? t}</p>
            <p className="text-xl font-bold text-slate-900">{v.c}/{v.t}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded bg-slate-200">
              <div className={`h-full ${v.c / v.t >= 0.75 ? "bg-emerald-500" : v.c / v.t >= 0.5 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${(v.c / v.t) * 100}%` }} />
            </div>
          </Card>
        ))}
      </div>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">Question</th>
              <th className="p-3">Your answer</th>
              <th className="p-3">Correct answer</th>
              <th className="p-3">Why</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => {
              const it = byQ.get(k.id);
              return (
                <tr key={k.id} className="border-t border-slate-100 align-top">
                  <td className="p-3 font-semibold">{k.number}</td>
                  <td className="max-w-56 p-3 text-slate-700">
                    {prompts.get(k.number)}
                    <span className="mt-1 block text-xs text-slate-400">{SKILL_LABELS[k.skill] ?? k.skill}</span>
                  </td>
                  <td className="p-3">
                    <span className={`inline-flex items-center gap-1 font-medium ${it?.correct ? "text-emerald-700" : "text-rose-700"}`}>
                      {it?.correct ? <Check className="h-4 w-4" aria-label="correct" /> : <X className="h-4 w-4" aria-label="wrong" />}
                      {it?.given || <em className="text-slate-400">blank</em>}
                    </span>
                  </td>
                  <td className="p-3 font-medium text-slate-900">{k.answer.join(" / ")}</td>
                  <td className="max-w-72 p-3 text-slate-600">{k.explanation}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      {content.module === "listening" && (
        <details className="mt-6">
          <summary className="cursor-pointer font-semibold text-indigo-700">Show the audio transcript</summary>
          <div className="mt-3 space-y-4">
            {content.sections.map((s) => (
              <Card key={s.title}>
                <h3 className="mb-2 font-semibold">{s.title}</h3>
                {s.script.map((l, i) => (
                  <p key={i} className="mb-1 text-sm text-slate-700"><strong>{l.speaker}:</strong> {l.text}</p>
                ))}
              </Card>
            ))}
          </div>
        </details>
      )}
    </>
  );
}

function Feedback({ feedback, criteria, answers, module }: { feedback: AttemptFeedback | null; criteria: Record<string, number> | null; answers: Record<string, string>; module: string }) {
  if (!feedback) return <p>No feedback was saved for this attempt.</p>;
  return (
    <div className="space-y-6">
      {feedback.estimated && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">This is a rough estimate, not an examiner-style mark, because AI marking was unavailable.</p>}
      <Card>
        <p className="text-slate-800">{feedback.summary}</p>
        {criteria && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(criteria).map(([k, v]) => (
              <div key={k} className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-600">{k}</p>
                <p className="text-xl font-bold text-slate-900">{v.toFixed(1)}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
      {(feedback.strengths.length > 0 || feedback.improvements.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h2 className="mb-2 font-semibold text-emerald-700">What you did well</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">{feedback.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
          </Card>
          <Card>
            <h2 className="mb-2 font-semibold text-rose-700">What to improve</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">{feedback.improvements.map((s) => <li key={s}>{s}</li>)}</ul>
          </Card>
        </div>
      )}
      {feedback.parts?.map((p) => (
        <Card key={p.label}>
          <div className="mb-3 flex items-center gap-3">
            <h2 className="text-lg font-semibold text-slate-900">{p.label}</h2>
            {module === "writing" && <BandPill band={p.band} />}
          </div>
          {Object.keys(p.criteria).length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {Object.entries(p.criteria).map(([k, v]) => (
                <span key={k} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">{k}: <strong>{v}</strong></span>
              ))}
            </div>
          )}
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">{p.comments.map((c) => <li key={c}>{c}</li>)}</ul>
          {p.corrections && p.corrections.length > 0 && (
            <div className="mt-4">
              <h3 className="mb-2 text-sm font-semibold text-slate-900">Corrections</h3>
              <ul className="space-y-2 text-sm">
                {p.corrections.map((c, i) => (
                  <li key={i} className="rounded-lg bg-slate-50 p-3">
                    <span className="text-rose-700 line-through">{c.original}</span> <span className="font-medium text-emerald-700">{c.better}</span>
                    <span className="block text-xs text-slate-500">{c.why}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      ))}
      <details>
        <summary className="cursor-pointer font-semibold text-indigo-700">{module === "writing" ? "Show your answers" : "Show your transcript"}</summary>
        <div className="mt-3 space-y-3">
          {Object.entries(answers).map(([k, v]) => (
            <Card key={k}>
              <p className="mb-1 text-xs font-semibold uppercase text-slate-500">{k.replace(/^task/, "Task ")}</p>
              <p className="whitespace-pre-wrap text-sm text-slate-800">{v || "(no answer)"}</p>
            </Card>
          ))}
        </div>
      </details>
      <p className="text-sm text-slate-500">
        Scores are AI estimates based on the public IELTS band descriptors. <Link href="/coach" className="text-indigo-600">The coach</Link> uses them to plan what to practise next.
      </p>
    </div>
  );
}
