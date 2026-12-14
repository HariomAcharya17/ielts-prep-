import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Bot } from "lucide-react";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/server/auth";
import { accuracyBreakdown, moduleBands } from "@/lib/server/coach";
import { BandPill, Card, LinkButton, ModuleBadge, PageTitle, MODULE_STYLE } from "@/components/ui";
import { TargetBandPicker } from "@/components/TargetBandPicker";
import { SkillBars } from "@/components/SkillBars";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const user = await requireUser("/dashboard");
  const [bands, acc, recent] = await Promise.all([
    moduleBands(user.id),
    accuracyBreakdown(user.id),
    db
      .select({ id: schema.attempts.id, module: schema.attempts.module, band: schema.attempts.band, at: schema.attempts.submittedAt, title: schema.tests.title, raw: schema.attempts.rawScore, max: schema.attempts.maxScore })
      .from(schema.attempts)
      .innerJoin(schema.tests, eq(schema.tests.id, schema.attempts.testId))
      .where(eq(schema.attempts.userId, user.id))
      .orderBy(desc(schema.attempts.submittedAt))
      .limit(10),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title={`Hi, ${user.name.split(" ")[0]}`} subtitle="Your latest band in each module, and where you lose the most marks.">
        <TargetBandPicker value={user.targetBand} />
      </PageTitle>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="flex flex-col items-center justify-center bg-indigo-600 text-center text-white">
          <p className="text-sm opacity-90">Estimated overall</p>
          <p className="text-4xl font-bold">{bands.overall?.toFixed(1) ?? "–"}</p>
          <p className="text-xs opacity-80">{bands.overall == null ? "Take all four modules" : `Target ${user.targetBand.toFixed(1)}`}</p>
        </Card>
        {(["listening", "reading", "writing", "speaking"] as const).map((m) => (
          <Card key={m} className="flex flex-col gap-2">
            <p className={`text-sm font-semibold ${MODULE_STYLE[m].color}`}>{MODULE_STYLE[m].label}</p>
            <BandPill band={bands.latest[m]} size="lg" />
            <p className="text-xs text-slate-500">
              {bands.history[m].length ? `${bands.history[m].length} attempt${bands.history[m].length > 1 ? "s" : ""}` : <Link className="text-indigo-600" href="/tests">Take a test</Link>}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Accuracy by skill (Reading and Listening)</h2>
            <LinkButton href="/coach"><Bot className="h-4 w-4" aria-hidden /> Get my study plan</LinkButton>
          </div>
          {acc.bySkill.length ? <SkillBars rows={acc.bySkill} /> : <p className="text-sm text-slate-500">Take a Reading or Listening test to see your accuracy by skill.</p>}
          {acc.byQuestionType.length > 0 && (
            <>
              <h3 className="mb-3 mt-6 font-semibold text-slate-900">By question type</h3>
              <SkillBars rows={acc.byQuestionType} />
            </>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold text-slate-900">Recent tests</h2>
          {recent.length ? (
            <ul className="divide-y divide-slate-100">
              {recent.map((r) => (
                <li key={r.id}>
                  <Link href={`/results/${r.id}`} className="flex items-center gap-3 py-2 hover:bg-slate-50">
                    <BandPill band={r.band} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{r.title}</p>
                      <p className="flex items-center gap-2 text-xs text-slate-500">
                        <ModuleBadge module={r.module} /> {r.at.toLocaleDateString("en-GB")}
                        {r.raw != null && ` · ${r.raw}/${r.max}`}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No tests yet. <Link href="/tests" className="text-indigo-600">Start one</Link>.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
