"use client";

import { useMemo, useState, useTransition } from "react";
import clsx from "clsx";
import { Bookmark, BookmarkCheck, Search, Volume2 } from "lucide-react";
import { toggleSavedWord } from "@/app/actions";
import { pickVoice, speak, useVoices } from "@/lib/speech";
import { btn, Card } from "./ui";

interface Word {
  id: number;
  word: string;
  pos: string;
  definition: string;
  example: string;
  topic: string;
  level: string;
  synonyms: string[];
}

export function VocabBrowser({ words, savedIds, signedIn, initialTopic }: { words: Word[]; savedIds: number[]; signedIn: boolean; initialTopic?: string }) {
  const topics = useMemo(() => [...new Set(words.map((w) => w.topic))], [words]);
  const [topic, setTopic] = useState<string | null>(initialTopic && topics.includes(initialTopic) ? initialTopic : null);
  const [q, setQ] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState(() => new Set(savedIds));
  const [, start] = useTransition();
  const voices = useVoices();

  const shown = words.filter(
    (w) =>
      (!topic || w.topic === topic) &&
      (!savedOnly || saved.has(w.id)) &&
      (!q || w.word.toLowerCase().includes(q.toLowerCase()) || w.definition.toLowerCase().includes(q.toLowerCase()) || w.synonyms.some((s) => s.toLowerCase().includes(q.toLowerCase()))),
  );

  const toggle = (id: number) =>
    start(async () => {
      const r = await toggleSavedWord(id);
      setSaved((s) => {
        const n = new Set(s);
        if (r.saved) n.add(id);
        else n.delete(id);
        return n;
      });
    });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search words, meanings, synonyms" className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm" />
          </label>
          {signedIn && (
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} className="accent-indigo-600" /> Saved only ({saved.size})
            </label>
          )}
        </div>
        <div className="mb-5 flex flex-wrap gap-2">
          {[null, ...topics].map((t) => (
            <button key={t ?? "all"} onClick={() => setTopic(t)} className={clsx("rounded-full px-3 py-1 text-sm", topic === t ? "bg-indigo-600 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50")}>
              {t ?? "All topics"}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {shown.map((w) => (
            <Card key={w.id} className="p-4">
              <div className="mb-1 flex items-start gap-2">
                <h3 className="flex-1 text-lg font-semibold text-slate-900">{w.word}</h3>
                <button onClick={() => speak(w.word, { lang: "en-GB", voice: pickVoice(voices, "en-GB") })} className="text-slate-400 hover:text-indigo-600" aria-label={`Say ${w.word} in British English`} title="British">
                  <Volume2 className="h-4 w-4" />
                </button>
                {signedIn && (
                  <button onClick={() => toggle(w.id)} className="text-slate-400 hover:text-indigo-600" aria-label={saved.has(w.id) ? "Remove from saved" : "Save word"}>
                    {saved.has(w.id) ? <BookmarkCheck className="h-4 w-4 text-indigo-600" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                )}
              </div>
              <p className="mb-2 text-xs text-slate-500">{w.pos} · {w.level} · {w.topic}</p>
              <p className="text-sm text-slate-800">{w.definition}</p>
              <p className="mt-1 text-sm italic text-slate-600">&ldquo;{w.example}&rdquo;</p>
              {w.synonyms.length > 0 && <p className="mt-2 text-xs text-slate-600"><strong>Paraphrase with:</strong> {w.synonyms.join(", ")}</p>}
            </Card>
          ))}
          {!shown.length && <p className="text-sm text-slate-500">No words match. Try the dictionary.</p>}
        </div>
      </div>
      <Dictionary initial={q} />
    </div>
  );
}

interface DictEntry {
  word: string;
  phonetics?: { text?: string; audio?: string }[];
  meanings: { partOfSpeech: string; definitions: { definition: string; example?: string }[]; synonyms?: string[] }[];
  sourceUrls?: string[];
}

/** Looks words up with the free Dictionary API (dictionaryapi.dev, data from Wiktionary). */
function Dictionary({ initial }: { initial: string }) {
  const [word, setWord] = useState("");
  const [entry, setEntry] = useState<DictEntry | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "missing" | "error">("idle");

  const lookup = async (w: string) => {
    const term = w.trim().toLowerCase();
    if (!term || !/^[a-z' -]{1,40}$/.test(term)) return;
    setStatus("loading");
    setEntry(null);
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(term)}`);
      if (res.status === 404) return setStatus("missing");
      if (!res.ok) throw new Error();
      const data = (await res.json()) as DictEntry[];
      setEntry(data[0]);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  };

  const audio = entry?.phonetics?.find((p) => p.audio)?.audio;
  return (
    <div className="lg:sticky lg:top-20 lg:self-start">
      <Card>
        <h2 className="mb-3 font-semibold text-slate-900">Dictionary</h2>
        <form
          className="mb-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            lookup(word);
          }}
        >
          <input value={word} onChange={(e) => setWord(e.target.value)} placeholder={initial || "Look up any word"} className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <button className={btn.primary} disabled={status === "loading"}>Look up</button>
        </form>
        {status === "loading" && <p className="text-sm text-slate-500">Looking up…</p>}
        {status === "missing" && <p className="text-sm text-slate-600">No entry found. Check the spelling.</p>}
        {status === "error" && <p className="text-sm text-rose-700">The dictionary service is not responding. Try again later.</p>}
        {entry && (
          <div className="max-h-[60vh] overflow-y-auto">
            <div className="mb-2 flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-900">{entry.word}</h3>
              <span className="text-slate-500">{entry.phonetics?.find((p) => p.text)?.text}</span>
              {audio && (
                <button onClick={() => new Audio(audio).play()} className="text-slate-400 hover:text-indigo-600" aria-label="Play pronunciation">
                  <Volume2 className="h-4 w-4" />
                </button>
              )}
            </div>
            {entry.meanings.map((m, i) => (
              <div key={i} className="mb-3">
                <p className="text-xs font-semibold uppercase text-indigo-700">{m.partOfSpeech}</p>
                <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-800">
                  {m.definitions.slice(0, 3).map((d, j) => (
                    <li key={j}>
                      {d.definition}
                      {d.example && <span className="block italic text-slate-500">&ldquo;{d.example}&rdquo;</span>}
                    </li>
                  ))}
                </ol>
                {m.synonyms && m.synonyms.length > 0 && <p className="mt-1 text-xs text-slate-600">Synonyms: {m.synonyms.slice(0, 6).join(", ")}</p>}
              </div>
            ))}
            <p className="text-xs text-slate-400">Source: Wiktionary via dictionaryapi.dev (CC BY-SA)</p>
          </div>
        )}
      </Card>
    </div>
  );
}
