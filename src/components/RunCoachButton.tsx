"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bot } from "lucide-react";
import { generateCoachReport } from "@/app/actions";
import { btn } from "./ui";

export function RunCoachButton({ hasReport }: { hasReport: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        className={btn.primary}
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const r = await generateCoachReport();
            if (!r.ok) setError(r.error);
            router.refresh();
          })
        }
      >
        <Bot className={`h-4 w-4 ${pending ? "animate-bounce" : ""}`} aria-hidden />
        {pending ? "Analysing your answers…" : hasReport ? "Analyse again" : "Analyse my results"}
      </button>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
    </div>
  );
}
