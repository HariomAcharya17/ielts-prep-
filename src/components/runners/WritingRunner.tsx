"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { submitWriting } from "@/app/actions";
import type { WritingTask } from "@/content/types";
import { TaskChart } from "@/components/TaskChart";
import { btn } from "@/components/ui";
import { wordCount } from "@/lib/scoring";
import { TimerBadge, useCountdown, useSavedAnswers } from "./shared";

export function WritingRunner({ slug, title, durationMin, tasks, aiOn }: { slug: string; title: string; durationMin: number; tasks: WritingTask[]; aiOn: boolean }) {
  const router = useRouter();
  const [answers, setAnswers, clearSaved] = useSavedAnswers<Record<string, string>>(`bandup:${slug}`, {});
  const [active, setActive] = useState(0);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const submitted = useRef(false);

  // The timer submits automatically when time runs out.
  const submitRef = useRef<(force?: boolean) => void>(() => {});
  const timer = useCountdown(durationMin, () => submitRef.current(true));

  const submit = (force = false) => {
    if (submitted.current) return;
    const short = tasks.filter((t) => wordCount(answers[`task${t.task}`] ?? "") < t.minWords);
    if (!force && short.length && !confirm(`${short.map((t) => `Task ${t.task}`).join(" and ")} ${short.length > 1 ? "are" : "is"} under the minimum word count. Submit anyway?`)) return;
    submitted.current = true;
    startTransition(async () => {
      try {
        const { attemptId } = await submitWriting(slug, answers, timer.elapsed());
        clearSaved();
        router.push(`/results/${attemptId}`);
      } catch {
        submitted.current = false;
        setError("Could not submit. Try again; your writing is saved on this device.");
      }
    });
  };
  useEffect(() => {
    submitRef.current = submit;
  });
  const task = tasks[active];
  const key = `task${task.task}`;
  const words = wordCount(answers[key] ?? "");

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-2">
        <h1 className="font-semibold text-slate-900">{title}</h1>
        <div className="flex gap-1" role="tablist">
          {tasks.map((t, i) => (
            <button key={t.task} role="tab" aria-selected={i === active} onClick={() => setActive(i)} className={clsx("rounded-lg px-3 py-1 text-sm font-medium", i === active ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
              Task {t.task} · {wordCount(answers[`task${t.task}`] ?? "")} words
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <TimerBadge seconds={timer.left} />
          <button className={btn.primary} onClick={() => submit()} disabled={pending}>
            {pending ? (aiOn ? "The examiner is marking…" : "Marking…") : "Submit for marking"}
          </button>
        </div>
      </div>
      {error && <p role="alert" className="bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}
      {!aiOn && <p className="bg-amber-50 px-4 py-2 text-sm text-amber-800">AI marking is off on this site, so you will get a rough estimate only.</p>}

      <div className="grid min-h-0 flex-1 lg:grid-cols-2">
        <div className="min-h-0 overflow-y-auto border-r border-slate-200 bg-white p-6">
          <p className="mb-1 text-sm font-semibold text-slate-500">Writing Task {task.task} · spend about {task.minutes} minutes</p>
          <p className="mb-6 text-slate-800">{task.prompt}</p>
          {task.chart && <TaskChart chart={task.chart} />}
        </div>
        <div className="flex min-h-0 flex-col bg-slate-50 p-6">
          <textarea
            aria-label={`Your answer for Task ${task.task}`}
            value={answers[key] ?? ""}
            onChange={(e) => setAnswers((a) => ({ ...a, [key]: e.target.value }))}
            disabled={pending}
            spellCheck={false}
            placeholder={`Write your Task ${task.task} answer here…`}
            className="min-h-0 flex-1 resize-none rounded-xl border border-slate-300 bg-white p-4 font-serif text-[16px] leading-7 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <p className={clsx("mt-2 text-sm", words >= task.minWords ? "text-emerald-700" : "text-slate-500")}>
            {words} / {task.minWords} words minimum. Spell check is off, as in the real test.
          </p>
        </div>
      </div>
    </div>
  );
}
