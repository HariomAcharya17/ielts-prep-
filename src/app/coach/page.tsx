import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/server/auth";
import { aiConfigured } from "@/lib/server/ai";
import { accuracyBreakdown } from "@/lib/server/coach";
import { Card, ModuleBadge, PageTitle } from "@/components/ui";
import { SkillBars } from "@/components/SkillBars";
import { RunCoachButton } from "@/components/RunCoachButton";

export const metadata: Metadata = { title: "AI coach" };

const SEVERITY = { high: "border-rose-300 bg-rose-50", medium: "border-amber-300 bg-amber-50", low: "border-slate-200 bg-slate-50" };

export default async function CoachPage() {
  const user = await requireUser("/coach");
  const [[latest], acc] = await Promise.all([
    db.select().from(schema.coachReports).where(eq(schema.coachReports.userId, user.id)).orderBy(desc(schema.coachReports.createdAt)).limit(1),
    accuracyBreakdown(user.id),
  ]);
  const r = latest?.report;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <PageTitle
        title="Your AI coach"
        subtitle="The coach is an AI agent. It looks up your scores, every wrong answer and your Writing and Speaking criteria, finds the patterns, and builds a plan for the next 7 days."
      >
        <RunCoachButton hasReport={Boolean(r)} />
      </PageTitle>
      {!aiConfigured() && <p className="mb-6 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">AI is off on this site, so the coach uses rule-based analysis of your results.</p>}

      {!r ? (
        <Card className="text-center text-slate-600">
          <p className="mb-2">No report yet. Take a few tests, then press <strong>Analyse my results</strong>.</p>
          <Link href="/tests" className="text-indigo-600">Go to mock tests</Link>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-start gap-4">
              <div className="flex-1">
                <p className="text-xs text-slate-500">Report from {latest.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}{r.aiUsed ? "" : " · rule-based"}</p>
                <p className="mt-1 text-slate-800">{r.overview}</p>
              </div>
              {r.estimatedBand != null && (
                <div className="rounded-xl bg-indigo-600 px-5 py-3 text-center text-white">
                  <p className="text-xs opacity-90">Estimated overall</p>
                  <p className="text-3xl font-bold">{r.estimatedBand.toFixed(1)}</p>
                  <p className="text-xs opacity-80">Target {user.targetBand.toFixed(1)}</p>
                </div>
              )}
            </div>
          </Card>

          <section>
            <h2 className="mb-3 text-lg font-bold text-slate-900">Where you are losing marks</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {r.weakAreas.map((w, i) => (
                <div key={i} className={`rounded-xl border p-4 ${SEVERITY[w.severity]}`}>
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-xs font-bold uppercase text-slate-600">{w.severity}</span>
                    <ModuleBadge module={w.module.toLowerCase()} />
                  </div>
                  <h3 className="font-semibold text-slate-900">{w.area}</h3>
                  <p className="mt-1 text-sm text-slate-700"><strong>Evidence:</strong> {w.evidence}</p>
                  <p className="mt-1 text-sm text-slate-700"><strong>Fix:</strong> {w.fix}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-bold text-slate-900">Your 7-day plan</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {r.plan.map((d) => (
                <Card key={d.day} className="p-4">
                  <p className="mb-2 text-sm font-bold text-indigo-700">{d.day}</p>
                  <ul className="list-disc space-y-1 pl-4 text-sm text-slate-700">{d.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
                </Card>
              ))}
            </div>
          </section>

          {r.recommended.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold text-slate-900">Recommended next</h2>
              <div className="flex flex-wrap gap-2">
                {r.recommended.filter((x) => x.href.startsWith("/")).map((x) => (
                  <Link key={x.href + x.label} href={x.href} className="rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100">
                    {x.label}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {acc.bySkill.length > 0 && (
            <Card>
              <h2 className="mb-4 font-semibold text-slate-900">Accuracy by skill</h2>
              <SkillBars rows={acc.bySkill} />
            </Card>
          )}

          {r.trace.length > 0 && (
            <details className="text-sm text-slate-600">
              <summary className="cursor-pointer">What the agent looked at ({r.trace.length} steps)</summary>
              <ol className="mt-2 list-decimal space-y-1 pl-6 font-mono text-xs">{r.trace.map((t, i) => <li key={i}>{t}</li>)}</ol>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
