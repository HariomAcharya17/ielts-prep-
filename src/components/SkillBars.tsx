import { ModuleBadge } from "./ui";

export function SkillBars({ rows }: { rows: { module: string; label: string; correct: number; total: number; accuracy: number }[] }) {
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={`${r.module}-${r.label}`}>
          <div className="mb-1 flex items-center gap-2 text-sm">
            <ModuleBadge module={r.module} />
            <span className="flex-1 text-slate-800">{r.label}</span>
            <span className="tabular-nums text-slate-600">{r.correct}/{r.total} · {r.accuracy}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded bg-slate-200">
            <div className={`h-full ${r.accuracy >= 75 ? "bg-emerald-500" : r.accuracy >= 50 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${r.accuracy}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
