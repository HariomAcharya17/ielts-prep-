"use client";

// Browser speech: text-to-speech (speechSynthesis) and speech-to-text
// (SpeechRecognition). Both are free and need no API key. Recognition works
// best in Chrome and Edge; other browsers fall back to typing.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export type Lang = "en-GB" | "en-US" | "en-AU";

/** Loads the browser's voices, which arrive asynchronously in Chrome. */
export function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);
  return voices;
}

const FEMALE = /female|woman|samantha|karen|serena|kate|moira|tessa|fiona|victoria|susan|zira|aria|jenny|libby|sonia|natasha|google uk english female|google us english/i;
const MALE = /male|man|daniel|arthur|oliver|alex|fred|tom|david|guy|ryan|george|lee|google uk english male/i;

/** Picks the best voice for a language and, when possible, a gender. */
export function pickVoice(voices: SpeechSynthesisVoice[], lang: Lang, gender?: "female" | "male"): SpeechSynthesisVoice | undefined {
  const norm = (l: string) => l.replace("_", "-").toLowerCase();
  const same = voices.filter((v) => norm(v.lang) === lang.toLowerCase());
  const pool = same.length ? same : voices.filter((v) => norm(v.lang).startsWith("en"));
  if (!pool.length) return undefined;
  const byGender = gender ? pool.filter((v) => (gender === "female" ? FEMALE.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, "")) : MALE.test(v.name) && !/female/i.test(v.name))) : [];
  const ranked = (byGender.length ? byGender : pool).sort((a, b) => score(b) - score(a));
  return ranked[0];
}
// Natural and online voices sound much better than the older system voices.
const score = (v: SpeechSynthesisVoice) => (/natural|neural|google|premium|enhanced/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);

export function speechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Speaks text and resolves when it finishes (or is cancelled). */
export function speak(text: string, opts: { voice?: SpeechSynthesisVoice; lang: Lang; rate?: number }): Promise<void> {
  return new Promise((resolve) => {
    if (!speechSupported()) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = opts.lang;
    if (opts.voice) u.voice = opts.voice;
    u.rate = opts.rate ?? 0.95;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
}

// ---------- Speech recognition ----------

interface RecognitionResult {
  isFinal: boolean;
  0: { transcript: string; confidence: number };
}
interface RecognitionEvent {
  resultIndex: number;
  results: { length: number; [i: number]: RecognitionResult };
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function recognitionSupported() {
  return recognitionCtor() !== null;
}

const noSubscribe = () => () => {};
/** True when the browser can do speech-to-text. Assumes yes during server rendering. */
export function useRecognitionSupported() {
  return useSyncExternalStore(noSubscribe, recognitionSupported, () => true);
}
/** True when the browser can speak text aloud. Assumes yes during server rendering. */
export function useSpeechSupported() {
  return useSyncExternalStore(noSubscribe, speechSupported, () => true);
}

/**
 * Continuous speech-to-text. Chrome stops recognition after a pause, so this
 * restarts it until stop() is called. Final text accumulates in `transcript`.
 */
export function useRecognizer(lang: Lang) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);
  const wanted = useRef(false);
  const finals = useRef<string[]>([]);
  const confidences = useRef<number[]>([]);
  const liveRef = useRef("");

  const start = useCallback(() => {
    const Ctor = recognitionCtor();
    if (!Ctor) {
      setError("Speech recognition is not available in this browser. Use Chrome or Edge, or type your answer.");
      return;
    }
    setError(null);
    finals.current = [];
    confidences.current = [];
    liveRef.current = "";
    setTranscript("");
    setInterim("");
    wanted.current = true;
    const r = new Ctor();
    r.lang = lang;
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          finals.current.push(res[0].transcript.trim());
          if (res[0].confidence > 0) confidences.current.push(res[0].confidence);
        } else live += res[0].transcript;
      }
      liveRef.current = live.trim();
      setTranscript(finals.current.join(" "));
      setInterim(live);
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        wanted.current = false;
        setError("Microphone access was blocked. Allow the microphone in your browser's address bar, then try again.");
      }
    };
    r.onend = () => {
      if (wanted.current) {
        try {
          r.start();
          return;
        } catch {
          /* fall through */
        }
      }
      setListening(false);
      setInterim("");
    };
    rec.current = r;
    r.start();
    setListening(true);
  }, [lang]);

  const stop = useCallback((): { text: string; confidence?: number } => {
    wanted.current = false;
    rec.current?.stop();
    setListening(false);
    const c = confidences.current;
    // Words still being recognised when the user pressed stop count too.
    const text = [...finals.current, liveRef.current].filter(Boolean).join(" ").trim();
    liveRef.current = "";
    return { text, confidence: c.length ? c.reduce((a, b) => a + b, 0) / c.length : undefined };
  }, []);

  useEffect(() => () => {
    wanted.current = false;
    rec.current?.abort();
  }, []);

  return { listening, transcript, interim, error, start, stop };
}
