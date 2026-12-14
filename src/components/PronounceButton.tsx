"use client";

import { Volume2 } from "lucide-react";
import { pickVoice, speak, stopSpeaking, useVoices, type Lang } from "@/lib/speech";

export function PronounceButton({ text, lang, label }: { text: string; lang: Lang; label: string }) {
  const voices = useVoices();
  return (
    <button
      type="button"
      onClick={() => {
        stopSpeaking();
        speak(text, { lang, voice: pickVoice(voices, lang), rate: 0.85 });
      }}
      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
      aria-label={`Hear "${text}" in ${label} English`}
    >
      <Volume2 className="h-3.5 w-3.5" aria-hidden /> {label}
    </button>
  );
}
