import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { Clock } from "lucide-react";
import { db, schema } from "@/db";
import { getUser } from "@/lib/server/auth";
import { Card, ModuleBadge, PageTitle, MODULE_STYLE, BandPill } from "@/components/ui";

export const metadata: Metadata = { title: "Mock tests" };

const ORDER = ["listening", "reading", "writing", "speaking"] as const;

export default async function TestsPage() {
  const user = await getUser();
  const tests = await db
    .select({ id: schema.tests.id, slug: schema.tests.slug, title: schema.tests.title, module: schema.tests.module, description: schema.tests.description, durationMin: schema.tests.durationMin, difficulty: schema.tests.difficulty })
    .from(schema.tests)
    .orderBy(asc(schema.tests.slug));
  const best = new Map<string, number>();
  if (user) {
    const rows = await db.select({ testId: schema.attempts.testId, band: schema.attempts.band }).from(schema.attempts).where(eq(schema.attempts.userId, user.id));
    for (const r of rows) if (r.band != null) best.set(r.testId, Math.max(best.get(r.testId) ?? 0, r.band));
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title="Mock tests" subtitle="Original practice tests in the official IELTS Academic format. Timed, marked instantly, and saved to your dashboard." />
      {ORDER.map((m) => {
        const list = tests.filter((t) => t.module === m);
        if (!list.length) return null;
        return (
          <section key={m} className="mb-10">
            <h2 className={`mb-3 text-lg font-bold ${MODULE_STYLE[m].color}`}>{MODULE_STYLE[m].label}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((t) => (
                <Link key={t.slug} href={`/tests/${t.slug}`} className="group">
                  <Card className="flex h-full flex-col transition group-hover:border-indigo-300 group-hover:shadow">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <ModuleBadge module={t.module} />
                      {best.has(t.id) ? <span className="flex items-center gap-1 text-xs text-slate-500">Best <BandPill band={best.get(t.id)} /></span> : t.difficulty === "hard" && <span className="text-xs font-medium text-rose-600">Harder</span>}
                    </div>
                    <h3 className="font-semibold text-slate-900">{t.title}</h3>
                    <p className="mt-1 flex-1 text-sm text-slate-600">{t.description}</p>
                    <p className="mt-3 flex items-center gap-1 text-xs text-slate-500"><Clock className="h-3.5 w-3.5" aria-hidden /> {t.durationMin} minutes</p>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
