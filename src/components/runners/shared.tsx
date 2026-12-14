"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Clock } from "lucide-react";
import type { Question, QuestionGroup } from "@/content/types";

/** Counts down from `minutes`; calls onExpire once when it reaches zero. */
export function useCountdown(minutes: number, onExpire: () => void, running = true) {
  const [left, setLeft] = useState(minutes * 60);
  const started = useRef(0);
  const expired = useRef(false);
  const cb = useRef(onExpire);
  useEffect(() => {
    cb.current = onExpire;
  });
  useEffect(() => {
    started.current = Date.now();
  }, []);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          if (!expired.current) {
            expired.current = true;
            setTimeout(() => cb.current(), 0);
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);
  const elapsed = () => Math.round((Date.now() - started.current) / 1000);
  return { left, elapsed };
}

export function TimerBadge({ seconds }: { seconds: number }) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return (
    <span className={clsx("inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-semibold tabular-nums", seconds < 300 ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-700")} aria-live={seconds < 60 ? "polite" : "off"}>
      <Clock className="h-4 w-4" aria-hidden />
      {m}:{String(s).padStart(2, "0")}
    </span>
  );
}

/** Keeps answers in localStorage so a refresh does not lose work. */
export function useSavedAnswers<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring saved work after mount
      if (raw) setValue(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    loaded.current = true;
  }, [key]);
  useEffect(() => {
    if (loaded.current) localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  const clear = () => localStorage.removeItem(key);
  return [value, setValue, clear] as const;
}

const letter = (i: number) => String.fromCharCode(65 + i);

export function QuestionGroupView({
  group,
  answers,
  onAnswer,
  disabled,
}: {
  group: QuestionGroup<Question>;
  answers: Record<string, string>;
  onAnswer: (n: number, v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mb-8">
      <p className="mb-3 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">{group.instructions}</p>
      {group.choices && (
        <ul className="mb-4 grid gap-1 rounded-lg border border-slate-200 bg-white p-3 text-sm">
          {group.choices.map((c) => (
            <li key={c.label}>
              <span className="mr-2 inline-block min-w-6 font-bold text-slate-900">{c.label}</span>
              {c.text}
            </li>
          ))}
        </ul>
      )}
      <ol className="space-y-4">
        {group.questions.map((q) => (
          <li key={q.n} id={`q${q.n}`} className="scroll-mt-24">
            <QuestionInput q={q} group={group} value={answers[q.n] ?? ""} onChange={(v) => onAnswer(q.n, v)} disabled={disabled} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function QuestionInput({ q, group, value, onChange, disabled }: { q: Question; group: QuestionGroup<Question>; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const num = <span className="mr-2 inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-indigo-600 px-1.5 text-xs font-bold text-white">{q.n}</span>;

  if (q.type === "gap") {
    const [before, after] = q.prompt.includes("______") ? q.prompt.split("______") : [q.prompt + " ", ""];
    return (
      <div className="text-[15px] leading-8 text-slate-800">
        {num}
        {before}
        <input
          aria-label={`Question ${q.n}`}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="mx-1 w-40 rounded-md border border-slate-300 px-2 py-0.5 text-[15px] focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        {after}
      </div>
    );
  }

  if (q.type === "matching") {
    return (
      <label className="flex flex-wrap items-center gap-2 text-[15px] text-slate-800">
        {num}
        <span className="flex-1">{q.prompt}</span>
        <select
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">Choose…</option>
          {group.choices?.map((c) => (
            <option key={c.label} value={c.label}>{c.label}</option>
          ))}
        </select>
      </label>
    );
  }

  const options =
    q.type === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"].map((v) => ({ v, t: v })) : q.type === "ynng" ? ["YES", "NO", "NOT GIVEN"].map((v) => ({ v, t: v })) : (q.options ?? []).map((t, i) => ({ v: letter(i), t: `${letter(i)}  ${t}` }));
  return (
    <fieldset className="text-[15px] text-slate-800">
      <legend className="mb-2">
        {num}
        {q.prompt}
      </legend>
      <div className={clsx("gap-2", q.type === "mcq" ? "grid" : "flex flex-wrap")}>
        {options.map((o) => (
          <label key={o.v} className={clsx("flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm", value === o.v ? "border-indigo-500 bg-indigo-50 text-indigo-900" : "border-slate-200 bg-white hover:border-slate-300")}>
            <input type="radio" name={`q${q.n}`} value={o.v} checked={value === o.v} disabled={disabled} onChange={() => onChange(o.v)} className="accent-indigo-600" />
            {o.t}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function QuestionNavigator({ numbers, answers }: { numbers: number[]; answers: Record<string, string> }) {
  return (
    <div className="flex flex-wrap gap-1">
      {numbers.map((n) => (
        <a
          key={n}
          href={`#q${n}`}
          className={clsx("flex h-7 w-7 items-center justify-center rounded-md text-xs font-semibold", answers[n]?.trim() ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600 hover:bg-slate-300")}
        >
          {n}
        </a>
      ))}
    </div>
  );
}
