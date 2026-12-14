"use client";

import { useState } from "react";
import clsx from "clsx";
import { btn, Card } from "./ui";

export function GrammarQuiz({ quiz }: { quiz: { q: string; options: string[]; answer: number; why: string }[] }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const score = quiz.filter((q, i) => picked[i] === q.answer).length;
  return (
    <div className="space-y-4">
      {quiz.map((q, i) => (
        <Card key={i} className="p-4">
          <p className="mb-2 font-medium text-slate-900">{i + 1}. {q.q}</p>
          <div className="flex flex-wrap gap-2">
            {q.options.map((o, j) => (
              <button
                key={j}
                disabled={checked}
                onClick={() => setPicked((p) => ({ ...p, [i]: j }))}
                className={clsx(
                  "rounded-lg border px-3 py-1.5 text-sm",
                  checked && j === q.answer ? "border-emerald-500 bg-emerald-50 text-emerald-800" : checked && picked[i] === j ? "border-rose-400 bg-rose-50 text-rose-800" : picked[i] === j ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:border-slate-300",
                )}
              >
                {o}
              </button>
            ))}
          </div>
          {checked && <p className="mt-2 text-sm text-slate-600">{q.why}</p>}
        </Card>
      ))}
      <div className="flex items-center gap-3">
        {checked ? (
          <>
            <p className="font-semibold text-slate-900">You scored {score}/{quiz.length}</p>
            <button className={btn.secondary} onClick={() => { setPicked({}); setChecked(false); }}>Try again</button>
          </>
        ) : (
          <button className={btn.primary} onClick={() => setChecked(true)} disabled={Object.keys(picked).length < quiz.length}>Check answers</button>
        )}
      </div>
    </div>
  );
}
