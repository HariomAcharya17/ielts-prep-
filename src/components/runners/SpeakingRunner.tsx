"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, Square, Volume2 } from "lucide-react";
import { submitSpeaking } from "@/app/actions";
import type { SpeakingPart } from "@/content/types";
import type { SpeakingAnswer } from "@/lib/server/examiner";
import { pickVoice, useRecognitionSupported, speak, stopSpeaking, useRecognizer, useVoices } from "@/lib/speech";
import { btn } from "@/components/ui";

type Step = { part: 1 | 2 | 3; question: string; kind: "question" | "cue"; partTitle: string; cue?: SpeakingPart["cueCard"] };

export function SpeakingRunner({ slug, title, parts, aiOn }: { slug: string; title: string; durationMin: number; parts: SpeakingPart[]; aiOn: boolean }) {
  const router = useRouter();
  const voices = useVoices();
  const examiner = useMemo(() => pickVoice(voices, "en-GB", "female"), [voices]);
  const rec = useRecognizer("en-GB");
  const canRecognise = useRecognitionSupported();

  const steps: Step[] = useMemo(
    () =>
      parts.flatMap((p): Step[] =>
        p.cueCard
          ? [{ part: p.part, question: p.cueCard.topic, kind: "cue" as const, partTitle: p.title, cue: p.cueCard }]
          : p.questions.map((q) => ({ part: p.part, question: q, kind: "question" as const, partTitle: p.title })),
      ),
    [parts],
  );

  const [index, setIndex] = useState(-1); // -1 = intro screen
  const [phase, setPhase] = useState<"asking" | "prep" | "answering">("asking");
  const [typed, setTyped] = useState("");
  const [countdown, setCountdown] = useState(0);
  const answers = useRef<SpeakingAnswer[]>([]);
  const answerStart = useRef(0);
  const testStart = useRef(0);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const step = steps[index];

  // Examiner reads the question, then recording starts (or the Part 2 preparation minute).
  useEffect(() => {
    if (index < 0 || !step) return;
    let cancelled = false;
    (async () => {
      setPhase("asking");
      const intro = step.kind === "cue" ? `Now, I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. You have one minute to prepare. ${step.question}` : step.question;
      await speak(intro, { lang: "en-GB", voice: examiner, rate: 0.95 });
      if (cancelled) return;
      if (step.kind === "cue") {
        setPhase("prep");
        setCountdown(step.cue!.prepSeconds);
      } else beginAnswer();
    })();
    return () => {
      cancelled = true;
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per question
  }, [index]);

  // Countdown for Part 2 preparation and the long turn.
  useEffect(() => {
    if (phase !== "prep" && !(phase === "answering" && step?.kind === "cue")) return;
    if (countdown <= 0) {
      if (phase === "prep") {
        speak("All right? Remember you have one to two minutes for this. Please start speaking now.", { lang: "en-GB", voice: examiner }).then(() => {
          beginAnswer();
          setCountdown(step!.cue!.talkSeconds);
        });
      } else finishAnswer();
      return;
    }
    const id = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ticks on countdown changes
  }, [countdown, phase]);

  function beginAnswer() {
    setPhase("answering");
    setTyped("");
    answerStart.current = Date.now();
    if (canRecognise) rec.start();
  }

  function finishAnswer() {
    if (!step) return;
    const result = canRecognise ? rec.stop() : { text: typed.trim(), confidence: undefined };
    const text = canRecognise ? (result.text || "") : typed.trim();
    answers.current.push({
      part: step.part,
      question: step.question,
      transcript: text,
      seconds: Math.round((Date.now() - answerStart.current) / 1000),
      ...(result.confidence ? { confidence: result.confidence } : {}),
    });
    if (index + 1 < steps.length) setIndex(index + 1);
    else submitAll();
  }

  function submitAll() {
    setIndex(steps.length); // finished screen
    startTransition(async () => {
      try {
        const { attemptId } = await submitSpeaking(slug, answers.current, Math.round((Date.now() - testStart.current) / 1000));
        router.push(`/results/${attemptId}`);
      } catch {
        setError("Could not submit your answers. Check your connection and press Try again.");
      }
    });
  }

  if (index < 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mb-6 text-slate-600">An examiner will ask you questions out loud in three parts, as in the real test. Answer by speaking; your speech is turned into text and marked on Fluency, Vocabulary, Grammar and Pronunciation.</p>
        <ul className="mb-6 space-y-2 text-sm text-slate-700">
          {parts.map((p) => (
            <li key={p.part}>
              <strong>Part {p.part}: {p.title}.</strong> {p.cueCard ? "1 minute to prepare, then speak for up to 2 minutes." : `${p.questions.length} questions.`}
            </li>
          ))}
        </ul>
        {!canRecognise && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Speech recognition is not available in this browser, so you will type your answers. For the full spoken test, use Chrome or Edge.</p>}
        {!aiOn && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">AI marking is off on this site, so you will get a rough estimate only.</p>}
        <p className="mb-6 text-sm text-slate-500">Use headphones if you can, so the examiner&apos;s voice is not picked up by your microphone.</p>
        <button
          className={`${btn.primary} px-6 py-3 text-base`}
          onClick={() => {
            testStart.current = Date.now();
            setIndex(0);
          }}
        >
          <Mic className="h-5 w-5" aria-hidden /> Start the speaking test
        </button>
      </div>
    );
  }

  if (index >= steps.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">Thank you, that is the end of the speaking test.</h1>
        {error ? (
          <>
            <p role="alert" className="mb-4 text-rose-700">{error}</p>
            <button className={btn.primary} onClick={submitAll} disabled={pending}>Try again</button>
          </>
        ) : (
          <p className="text-slate-600">{pending ? "The examiner is marking your answers…" : "Opening your results…"}</p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between text-sm text-slate-500">
        <span className="font-semibold text-rose-700">Part {step.part} · {step.partTitle}</span>
        <span>Question {index + 1} of {steps.length}</span>
      </div>
      <div className="mb-6 h-1.5 overflow-hidden rounded bg-slate-200">
        <div className="h-full bg-rose-500 transition-all" style={{ width: `${(index / steps.length) * 100}%` }} />
      </div>

      {step.kind === "cue" && step.cue ? (
        <div className="mb-6 rounded-xl border-2 border-slate-300 bg-white p-6">
          <p className="mb-3 text-lg font-semibold text-slate-900">{step.cue.topic}</p>
          <p className="mb-1 text-sm text-slate-600">You should say:</p>
          <ul className="list-inside list-disc space-y-1 text-slate-800">
            {step.cue.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      ) : (
        <div className="mb-6 flex items-start gap-3 rounded-xl bg-white p-6 shadow-sm">
          <Volume2 className="mt-1 h-5 w-5 shrink-0 text-rose-600" aria-hidden />
          <p className="text-lg text-slate-900">{step.question}</p>
        </div>
      )}

      {phase === "asking" && <p className="text-center text-slate-500">The examiner is speaking…</p>}

      {phase === "prep" && (
        <div className="text-center">
          <p className="mb-2 text-slate-700">Prepare your talk. You can make notes.</p>
          <p className="mb-4 font-mono text-4xl font-bold text-slate-900">{countdown}s</p>
          <textarea className="mb-4 h-28 w-full rounded-lg border border-slate-300 p-3 text-sm" placeholder="Notes (not marked)" />
          <button className={btn.secondary} onClick={() => setCountdown(0)}>I&apos;m ready, start now</button>
        </div>
      )}

      {phase === "answering" && (
        <div>
          {canRecognise ? (
            <div className="mb-4 min-h-32 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-rose-600">
                {rec.listening ? <Mic className="h-4 w-4 animate-pulse" aria-hidden /> : <MicOff className="h-4 w-4" aria-hidden />}
                {rec.listening ? "Listening… speak now" : "Microphone off"}
                {step.kind === "cue" && <span className="ml-auto font-mono text-slate-700">{Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, "0")}</span>}
              </p>
              <p className="text-slate-800">
                {rec.transcript} <span className="text-slate-400">{rec.interim}</span>
              </p>
              {rec.error && <p role="alert" className="mt-2 text-sm text-rose-700">{rec.error}</p>}
            </div>
          ) : (
            <textarea value={typed} onChange={(e) => setTyped(e.target.value)} className="mb-4 h-40 w-full rounded-xl border border-slate-300 p-4" placeholder="Type what you would say…" autoFocus />
          )}
          <div className="flex justify-center">
            <button className={btn.primary} onClick={finishAnswer}>
              <Square className="h-4 w-4" aria-hidden /> {index + 1 < steps.length ? "Finish answer, next question" : "Finish the test"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
