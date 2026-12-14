import type { WritingTask } from "@/content/types";

// Draws Writing Task 1 data as a grouped bar chart, a line graph or a table.
const COLORS = ["#4f46e5", "#0891b2", "#d97706", "#db2777"];

export function TaskChart({ chart }: { chart: NonNullable<WritingTask["chart"]> }) {
  if (chart.kind === "table") {
    return (
      <figure>
        <figcaption className="mb-2 text-center text-sm font-semibold text-slate-800">{chart.title}</figcaption>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="border border-slate-300 bg-slate-100 p-2 text-left">Activity</th>
              {chart.series.map((s) => (
                <th key={s.name} className="border border-slate-300 bg-slate-100 p-2">{s.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chart.labels.map((l, i) => (
              <tr key={l}>
                <td className="border border-slate-300 p-2">{l}</td>
                {chart.series.map((s) => (
                  <td key={s.name} className="border border-slate-300 p-2 text-center tabular-nums">{s.values[i]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    );
  }

  const W = 560;
  const H = 300;
  const pad = { l: 48, r: 16, t: 16, b: 40 };
  const max = Math.max(...chart.series.flatMap((s) => s.values));
  const top = Math.ceil(max / (max > 100 ? 100 : 10)) * (max > 100 ? 100 : 10);
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / top);
  const plotW = W - pad.l - pad.r;
  const ticks = Array.from({ length: 6 }, (_, i) => (top / 5) * i);
  const slot = plotW / chart.labels.length;

  return (
    <figure>
      <figcaption className="mb-2 text-center text-sm font-semibold text-slate-800">{chart.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${chart.kind} chart: ${chart.title}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#64748b">{t}</text>
          </g>
        ))}
        {chart.labels.map((l, i) => (
          <text key={l} x={pad.l + slot * i + slot / 2} y={H - pad.b + 18} textAnchor="middle" fontSize="12" fill="#334155">{l}</text>
        ))}
        {chart.kind === "bar"
          ? chart.series.map((s, si) => {
              const bw = (slot * 0.75) / chart.series.length;
              return s.values.map((v, i) => (
                <rect key={`${si}-${i}`} x={pad.l + slot * i + slot * 0.125 + bw * si} y={y(v)} width={bw - 2} height={y(0) - y(v)} fill={COLORS[si % COLORS.length]} rx="2">
                  <title>{`${s.name}, ${chart.labels[i]}: ${v}${chart.unit === "%" ? "%" : ` ${chart.unit}`}`}</title>
                </rect>
              ));
            })
          : chart.series.map((s, si) => (
              <g key={si}>
                <polyline fill="none" stroke={COLORS[si % COLORS.length]} strokeWidth="2.5" points={s.values.map((v, i) => `${pad.l + slot * i + slot / 2},${y(v)}`).join(" ")} />
                {s.values.map((v, i) => (
                  <circle key={i} cx={pad.l + slot * i + slot / 2} cy={y(v)} r="4" fill={COLORS[si % COLORS.length]}>
                    <title>{`${s.name}, ${chart.labels[i]}: ${v} ${chart.unit}`}</title>
                  </circle>
                ))}
              </g>
            ))}
        <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="#94a3b8" />
      </svg>
      <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs text-slate-700">
        {chart.series.map((s, i) => (
          <span key={s.name} className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
            {s.name}
          </span>
        ))}
      </div>
    </figure>
  );
}
