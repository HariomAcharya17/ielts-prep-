"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import { submitObjective } from "@/app/actions";
import type { ListeningSection, ReadingSection, TestContent } from "@/content/types";
import { pickVoice, speak, stopSpeaking, useSpeechSupported, useVoices } from "@/lib/speech";
import { btn } from "@/components/ui";
import { QuestionGroupView, QuestionNavigator, TimerBadge, useCountdown, useSavedAnswers } from "./shared";

type Content = Extract<TestContent, { module: "reading" | "listening" }>;

export function ObjectiveRunner({ slug, title, durationMin, content }: { slug: string; title: string; durationMin: number; content: Content }) {
  const router = useRouter();
  const [answers, setAnswers, clearSaved] = useSavedAnswers<Record<string, string>>(`bandup:${slug}`, {});
  const [section, setSection] = useState(0);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const submitted = useRef(false);

  const numbers = useMemo(() => content.sections.flatMap((s) => s.groups.flatMap((g) => g.questions.map((q) => q.n))), [content]);

  // The timer submits automatically when time runs out.
  const submitRef = useRef<(force?: boolean) => void>(() => {});
  const timer = useCountdown(durationMin, () => submitRef.current(true));

  const submit = (force = false) => {
    if (submitted.current) return;
    const blank = numbers.filter((n) => !answers[n]?.trim()).length;
    if (!force && blank > 0 && !confirm(`You have ${blank} unanswered question${blank === 1 ? "" : "s"}. Submit anyway?`)) return;
    submitted.current = true;
    stopSpeaking();
    startTransition(async () => {
      try {
        const { attemptId } = await submitObjective(slug, answers, timer.elapsed());
        clearSaved();
        router.push(`/results/${attemptId}`);
      } catch {
        submitted.current = false;
        setError("Could not submit. Check your connection and try again; your answers are saved on this device.");
      }
    });
  };
  useEffect(() => {
    submitRef.current = submit;
  });

  const sec = content.sections[section];
  const onAnswer = (n: number, v: string) => setAnswers((a) => ({ ...a, [n]: v }));

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-2">
        <h1 className="font-semibold text-slate-900">{title}</h1>
        <div className="flex gap-1" role="tablist">
          {content.sections.map((s, i) => (
            <button key={i} role="tab" aria-selected={i === section} onClick={() => setSection(i)} className={clsx("rounded-lg px-3 py-1 text-sm font-medium", i === section ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}>
              {content.module === "reading" ? `Passage ${i + 1}` : s.title}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <TimerBadge seconds={timer.left} />
          <button className={btn.primary} onClick={() => submit()} disabled={pending}>
            {pending ? "Marking…" : "Submit test"}
          </button>
        </div>
      </div>
      {error && <p role="alert" className="bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}

      <div className="grid min-h-0 flex-1 lg:grid-cols-2">
        <div className="min-h-0 overflow-y-auto border-r border-slate-200 bg-white p-6">
          {content.module === "reading" ? <Passage section={sec as ReadingSection} /> : <ListeningPlayer key={section} section={sec as ListeningSection} slug={slug} index={section} />}
        </div>
        <div className="min-h-0 overflow-y-auto bg-slate-50 p-6">
          {sec.groups.map((g, i) => (
            <QuestionGroupView key={i} group={g} answers={answers} onAnswer={onAnswer} disabled={pending} />
          ))}
          {section < content.sections.length - 1 && (
            <button className={btn.secondary} onClick={() => setSection(section + 1)}>
              Next: {content.module === "reading" ? `Passage ${section + 2}` : content.sections[section + 1].title}
            </button>
          )}
        </div>
      </div>

      <div className="border-t border-slate-200 bg-white px-4 py-2">
        <QuestionNavigator numbers={numbers} answers={answers} />
      </div>
    </div>
  );
}

function Passage({ section }: { section: ReadingSection }) {
  return (
    <article className="passage mx-auto max-w-2xl font-serif text-[17px] text-slate-800">
      <h2 className="mb-4 font-sans text-xl font-bold text-slate-900">{section.title}</h2>
      {section.paragraphs.map((p, i) => (
        <p key={i} className="mb-4">
          {p.label && <span className="mr-2 font-sans font-bold text-slate-900">{p.label}</span>}
          {p.text}
        </p>
      ))}
    </article>
  );
}

/**
 * Plays the part's script with the browser's voices. In exam mode the recording
 * plays once, as in the real test; practice mode allows replays.
 */
function ListeningPlayer({ section, slug, index }: { section: ListeningSection; slug: string; index: number }) {
  const voices = useVoices();
  const storageKey = `bandup:${slug}:played:${index}`;
  const [state, setState] = useState<"idle" | "playing" | "done">("idle");
  const supported = useSpeechSupported();
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore "already played" after a refresh
    if (localStorage.getItem(storageKey)) setState("done");
  }, [storageKey]);
  const [line, setLine] = useState(0);
  const [practice, setPractice] = useState(false);
  const stopRef = useRef(false);

  const play = async () => {
    stopRef.current = false;
    setState("playing");
    localStorage.setItem(storageKey, "1");
    for (let i = 0; i < section.script.length; i++) {
      if (stopRef.current) break;
      setLine(i);
      const l = section.script[i];
      await speak(l.text, { lang: l.voice, voice: pickVoice(voices, l.voice, l.gender), rate: 0.93 });
      await new Promise((r) => setTimeout(r, 350));
    }
    setState("done");
  };
  const stop = () => {
    stopRef.current = true;
    stopSpeaking();
    setState("done");
  };

  if (!supported) {
    return <p className="rounded-lg bg-amber-50 p-4 text-amber-800">Your browser cannot play the audio. Please use a recent version of Chrome, Edge or Safari.</p>;
  }

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="mb-1 text-xl font-bold text-slate-900">{section.title}</h2>
      <p className="mb-6 text-slate-600">{section.context}</p>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
        <Volume2 className={clsx("mx-auto mb-3 h-10 w-10", state === "playing" ? "animate-pulse text-indigo-600" : "text-slate-400")} aria-hidden />
        {state === "idle" && (
          <>
            <p className="mb-4 text-sm text-slate-600">Read the questions first. In the real test you hear the recording once only.</p>
            <button className={btn.primary} onClick={play}>
              <Play className="h-4 w-4" aria-hidden /> Play recording
            </button>
          </>
        )}
        {state === "playing" && (
          <>
            <p className="mb-1 text-sm font-medium text-slate-700">Playing… {section.script[line]?.speaker}</p>
            <div className="mx-auto mb-4 h-1.5 w-full max-w-xs overflow-hidden rounded bg-slate-200">
              <div className="h-full bg-indigo-600 transition-all" style={{ width: `${((line + 1) / section.script.length) * 100}%` }} />
            </div>
            <button className={btn.secondary} onClick={stop}>
              <Pause className="h-4 w-4" aria-hidden /> Stop
            </button>
          </>
        )}
        {state === "done" && (
          <>
            <p className="mb-4 text-sm text-slate-600">The recording has finished. Check your answers.</p>
            <label className="mb-3 flex items-center justify-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={practice} onChange={(e) => setPractice(e.target.checked)} className="accent-indigo-600" />
              Practice mode (allow replay)
            </label>
            {practice && (
              <button className={btn.secondary} onClick={play}>
                <RotateCcw className="h-4 w-4" aria-hidden /> Replay
              </button>
            )}
          </>
        )}
      </div>
      <p className="mt-4 text-xs text-slate-500">Voices: British, American and Australian English, using your device&apos;s speech voices. For the most natural voices use Chrome or Edge.</p>
    </div>
  );
}
