import Link from "next/link";
import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";

export const btn = {
  primary: "inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50",
  secondary: "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50",
  ghost: "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100",
};

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={clsx("rounded-xl border border-slate-200 bg-white p-5 shadow-sm", className)} {...props} />;
}

export function PageTitle({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-slate-600">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export const MODULE_STYLE: Record<string, { label: string; color: string; bg: string }> = {
  listening: { label: "Listening", color: "text-sky-700", bg: "bg-sky-50 border-sky-200" },
  reading: { label: "Reading", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
  writing: { label: "Writing", color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
  speaking: { label: "Speaking", color: "text-rose-700", bg: "bg-rose-50 border-rose-200" },
};

export function ModuleBadge({ module }: { module: string }) {
  const s = MODULE_STYLE[module];
  return <span className={clsx("inline-block rounded-full border px-2 py-0.5 text-xs font-semibold", s?.bg, s?.color)}>{s?.label ?? module}</span>;
}

export function BandPill({ band, size = "md" }: { band: number | null | undefined; size?: "md" | "lg" }) {
  if (band == null) return <span className="text-slate-400">–</span>;
  const tone = band >= 7 ? "bg-emerald-600" : band >= 6 ? "bg-indigo-600" : band >= 5 ? "bg-amber-500" : "bg-rose-500";
  return (
    <span className={clsx("inline-flex items-center justify-center rounded-lg font-bold text-white tabular-nums", tone, size === "lg" ? "h-14 min-w-14 px-3 text-2xl" : "h-7 min-w-9 px-2 text-sm")}>
      {band.toFixed(1)}
    </span>
  );
}

export function LinkButton({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: keyof typeof btn }) {
  return (
    <Link href={href} className={btn[variant]}>
      {children}
    </Link>
  );
}
