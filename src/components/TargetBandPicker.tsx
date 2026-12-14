"use client";

import { useTransition } from "react";
import { updateTargetBand } from "@/app/actions";

export function TargetBandPicker({ value }: { value: number }) {
  const [pending, start] = useTransition();
  return (
    <label className="flex items-center gap-2 text-sm text-slate-700">
      Target band
      <select
        defaultValue={value}
        disabled={pending}
        onChange={(e) => start(() => updateTargetBand(Number(e.target.value)))}
        className="rounded-lg border border-slate-300 bg-white px-2 py-1"
      >
        {[5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((b) => (
          <option key={b} value={b}>{b.toFixed(1)}</option>
        ))}
      </select>
    </label>
  );
}
