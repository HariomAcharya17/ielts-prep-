"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Mic, Send, Square, Volume2, RotateCcw } from "lucide-react";
import { DRILLS, TUTORS, type AccentId } from "@/lib/accent/tutors";
import { pickVoice, useRecognitionSupported, speak, stopSpeaking, useRecognizer, useVoices } from "@/lib/speech";
import { btn, Card } from "./ui";

type Msg = { role: "user" | "assistant"; content: string };

const TOPICS = ["Free conversation", "Hometown", "Food and cooking", "Travel", "Work and study", "Technology", "Hobbies", "The environment"];

export function AccentTrainer({ signedIn }: { signedIn: boolean }) {
  const [accent, setAccent] = useState<AccentId>("british");
  const [tab, setTab] = useState<"chat" | "drills">("chat");
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex gap-2" role="radiogroup" aria-label="Accent">
          {(Object.keys(TUTORS) as AccentId[]).map((id) => (
            <button
              key={id}
              role="radio"
              aria-checked={accent === id}
              onClick={() => setAccent(id)}
              className={clsx("rounded-xl border px-4 py-2 text-left", accent === id ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-white hover:border-slate-300")}
            >
              <span className="block font-semibold text-slate-900">{id === "british" ? "🇬🇧 British English" : "🇺🇸 American English"}</span>
              <span className="text-xs text-slate-600">{TUTORS[id].name}, {TUTORS[id].city}</span>
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-1 rounded-lg bg-slate-100 p-1">
          {(["chat", "drills"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={clsx("rounded-md px-3 py-1.5 text-sm font-medium", tab === t ? "bg-white shadow-sm" : "text-slate-600")}>
              {t === "chat" ? "Conversation" : "Shadowing drills"}
            </button>
          ))}
        </div>
      </div>
      {tab === "chat" ? (
        signedIn ? <TutorChat key={accent} accent={accent} /> : (
          <Card className="text-center text-slate-600">
            <Link href="/login?next=/accent" className="font-semibold text-indigo-600">Sign in</Link> to talk with a tutor. The shadowing drills work without an account.
          </Card>
        )
      ) : (
        <Drills accent={accent} />
      )}
    </div>
  );
}

function TutorChat({ accent }: { accent: AccentId }) {
  const tutor = TUTORS[accent];
  const voices = useVoices();
  const voice = useMemo(() => pickVoice(voices, tutor.lang, accent === "british" ? "female" : "male"), [voices, tutor.lang, accent]);
  const rec = useRecognizer(tutor.lang);
  const canMic = useRecognitionSupported();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: tutor.intro }]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), [messages]);
  useEffect(() => () => stopSpeaking(), []);

  const say = async (text: string) => {
    stopSpeaking();
    setSpeaking(true);
    await speak(text, { lang: tutor.lang, voice, rate: 0.95 });
    setSpeaking(false);
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setDraft("");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/accent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accent, topic: topic === TOPICS[0] ? undefined : topic, messages: next.slice(-40) }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) throw new Error(data.error ?? "No reply");
      setMessages((m) => [...m, { role: "assistant", content: data.reply! }]);
      say(data.reply);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = () => {
    if (rec.listening) {
      const { text } = rec.stop();
      send(text);
    } else {
      stopSpeaking();
      rec.start();
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
      <Card className="flex h-[32rem] flex-col p-0">
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div key={i} className={clsx("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div className={clsx("max-w-[80%] rounded-2xl px-4 py-2 text-[15px]", m.role === "user" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-900")}>
                {m.content}
                {m.role === "assistant" && (
                  <button onClick={() => say(m.content)} className="ml-2 inline-flex align-middle text-slate-500 hover:text-indigo-600" aria-label="Play this message">
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {busy && <p className="text-sm text-slate-500">{tutor.name} is thinking…</p>}
          {rec.listening && (
            <div className="flex justify-end">
              <p className="max-w-[80%] rounded-2xl border border-dashed border-indigo-300 px-4 py-2 text-[15px] text-slate-700">
                {rec.transcript} <span className="text-slate-400">{rec.interim || "Listening…"}</span>
              </p>
            </div>
          )}
          <div ref={end} />
        </div>
        {(error || rec.error) && <p role="alert" className="px-5 pb-2 text-sm text-rose-700">{error ?? rec.error}</p>}
        <form
          className="flex items-center gap-2 border-t border-slate-200 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
        >
          {canMic && (
            <button type="button" onClick={toggleMic} disabled={busy} className={clsx(btn.primary, rec.listening && "bg-rose-600 hover:bg-rose-700")} aria-label={rec.listening ? "Stop and send" : "Speak"}>
              {rec.listening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {rec.listening ? "Send" : "Speak"}
            </button>
          )}
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={canMic ? "…or type a message" : "Type a message"} className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
          <button className={btn.secondary} disabled={busy || !draft.trim()} aria-label="Send">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </Card>
      <div className="space-y-4">
        <Card className="p-4">
          <label className="text-sm font-semibold text-slate-900">
            Topic
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm font-normal">
              {TOPICS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
        </Card>
        <Card className="p-4 text-sm text-slate-600">
          <p className="mb-2 font-semibold text-slate-900">How to practise</p>
          <ul className="list-disc space-y-1 pl-4">
            <li>Press <strong>Speak</strong>, answer out loud, then press <strong>Send</strong>.</li>
            <li>Listen for how {tutor.name} pronounces vowels and the letter r.</li>
            <li>Replay any message with the speaker icon.</li>
            <li>Tips marked &ldquo;Quick tip&rdquo; correct your grammar.</li>
          </ul>
          {speaking && <p className="mt-2 text-indigo-600">Speaking…</p>}
        </Card>
      </div>
    </div>
  );
}

/** Word-overlap score between the target sentence and what the recogniser heard. */
function matchScore(target: string, heard: string) {
  const words = (s: string) => s.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
  const t = words(target);
  const h = new Set(words(heard));
  return t.length ? Math.round((t.filter((w) => h.has(w)).length / t.length) * 100) : 0;
}

function Drills({ accent }: { accent: AccentId }) {
  const voices = useVoices();
  const lang = TUTORS[accent].lang;
  const rec = useRecognizer(lang);
  const canMic = useRecognitionSupported();
  const [active, setActive] = useState<number | null>(null);
  const [results, setResults] = useState<Record<number, { heard: string; score: number }>>({});

  const play = (text: string, l: "en-GB" | "en-US") => speak(text, { lang: l, voice: pickVoice(voices, l), rate: 0.9 });

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {DRILLS.map((d, i) => (
        <Card key={i} className="p-4">
          <p className="mb-2 text-lg font-medium text-slate-900">{d.text}</p>
          <p className="mb-3 text-sm text-slate-600">{d.focus}</p>
          <div className="flex flex-wrap gap-2">
            <button className={btn.secondary} onClick={() => play(d.text, "en-GB")}><Volume2 className="h-4 w-4" aria-hidden /> 🇬🇧</button>
            <button className={btn.secondary} onClick={() => play(d.text, "en-US")}><Volume2 className="h-4 w-4" aria-hidden /> 🇺🇸</button>
            {canMic && (
              <button
                className={clsx(btn.primary, active === i && "bg-rose-600 hover:bg-rose-700")}
                disabled={active !== null && active !== i}
                onClick={() => {
                  if (active === i) {
                    const { text } = rec.stop();
                    setResults((r) => ({ ...r, [i]: { heard: text, score: matchScore(d.text, text) } }));
                    setActive(null);
                  } else {
                    stopSpeaking();
                    setActive(i);
                    rec.start();
                  }
                }}
              >
                {active === i ? <Square className="h-4 w-4" aria-hidden /> : results[i] ? <RotateCcw className="h-4 w-4" aria-hidden /> : <Mic className="h-4 w-4" aria-hidden />}
                {active === i ? "Stop" : `Say it (${accent === "british" ? "British" : "American"})`}
              </button>
            )}
          </div>
          {active === i && <p className="mt-2 text-sm text-slate-500">{rec.transcript} {rec.interim}</p>}
          {results[i] && active !== i && (
            <p className={clsx("mt-3 rounded-lg p-2 text-sm", results[i].score >= 80 ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800")}>
              Heard: &ldquo;{results[i].heard || "nothing"}&rdquo; · {results[i].score}% of words recognised
            </p>
          )}
        </Card>
      ))}
      {!canMic && <p className="text-sm text-slate-500 md:col-span-2">Recording needs Chrome or Edge. You can still listen to both accents.</p>}
      {rec.error && <p role="alert" className="text-sm text-rose-700 md:col-span-2">{rec.error}</p>}
    </div>
  );
}
