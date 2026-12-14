"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { Search } from "lucide-react";
import { btn } from "./ui";
import { wordHref } from "@/lib/dictionary-links";


/** Search box with autocomplete from the dictionary's 128,000 headwords. */
export function DictionarySearch({ autoFocus, defaultValue = "", size = "md" }: { autoFocus?: boolean; defaultValue?: string; size?: "md" | "lg" }) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);
  const [words, setWords] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (!term) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/dictionary/suggest?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const data = (await res.json()) as { words: string[] };
        setWords(data.words);
        setActive(-1);
      } catch {
        /* typing again cancels the request */
      }
    }, 150);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (w: string) => {
    if (!w.trim()) return;
    setOpen(false);
    router.push(wordHref(w));
  };
  const shown = q.trim() ? words : [];

  return (
    <form
      ref={box}
      role="search"
      className="relative flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        go(active >= 0 ? shown[active] : q);
      }}
    >
      <div className="relative flex-1">
        <Search className={clsx("pointer-events-none absolute left-3 text-slate-400", size === "lg" ? "top-3.5 h-5 w-5" : "top-2.5 h-4 w-4")} aria-hidden />
        <input
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, shown.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, -1));
            } else if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Search any English word"
          role="combobox"
          aria-controls="dict-suggestions"
          aria-label="Search the dictionary"
          aria-autocomplete="list"
          aria-expanded={open && shown.length > 0}
          autoComplete="off"
          spellCheck={false}
          className={clsx("w-full rounded-lg border border-slate-300 bg-white pr-3 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200", size === "lg" ? "py-3 pl-11 text-lg" : "py-2 pl-9 text-sm")}
        />
        {open && shown.length > 0 && (
          <ul id="dict-suggestions" role="listbox" className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
            {shown.map((w, i) => (
              <li key={w} role="option" aria-selected={i === active}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(w)} className={clsx("block w-full px-4 py-2 text-left text-sm", i === active ? "bg-indigo-50 text-indigo-800" : "hover:bg-slate-50")}>
                  {w}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button className={clsx(btn.primary, size === "lg" && "px-6 text-base")}>Look up</button>
    </form>
  );
}
