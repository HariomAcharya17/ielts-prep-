import Link from "next/link";
import { Bot, BookOpen, Headphones, Mic, PenLine, Languages, SpellCheck, BookMarked } from "lucide-react";
import { Card, btn } from "@/components/ui";

const MODULES = [
  { icon: Headphones, title: "Listening", text: "4 parts, 40 questions, read aloud in British, American and Australian voices.", color: "text-sky-600" },
  { icon: BookOpen, title: "Reading", text: "3 academic passages, 40 questions: True/False/Not Given, headings, completion and more.", color: "text-emerald-600" },
  { icon: PenLine, title: "Writing", text: "Task 1 charts and Task 2 essays, marked on the four official criteria.", color: "text-amber-600" },
  { icon: Mic, title: "Speaking", text: "A spoken examiner asks Parts 1–3; your answers are transcribed and scored.", color: "text-rose-600" },
];

const EXTRAS = [
  { icon: Bot, title: "AI coach agent", text: "Looks through every answer you've given, finds the question types and criteria where you lose marks, and builds a 7-day plan.", href: "/coach" },
  { icon: Languages, title: "Accent training", text: "Talk out loud with a British or an American tutor, and shadow sentences that sound different in each accent.", href: "/accent" },
  { icon: BookMarked, title: "Vocabulary & dictionary", text: "IELTS topic words with examples and synonyms, plus a full 128,000-word dictionary with British and American pronunciation.", href: "/dictionary" },
  { icon: SpellCheck, title: "Grammar", text: "Short lessons on the structures examiners reward, each with a quick quiz.", href: "/grammar" },
];

export default function Home() {
  return (
    <div>
      <section className="bg-gradient-to-b from-indigo-50 to-transparent">
        <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:py-24">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-indigo-600">Free IELTS Academic practice</p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Full mock tests, and an AI coach that tells you exactly what to fix</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Take timed Reading, Listening, Writing and Speaking tests. Get band scores, examiner-style feedback and a study plan built from your own mistakes. Free, always.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className={`${btn.primary} px-6 py-3 text-base`}>Create a free account</Link>
            <Link href="/tests" className={`${btn.secondary} px-6 py-3 text-base`}>Browse mock tests</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="mb-6 text-xl font-bold text-slate-900">All four modules, in the real exam format</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m) => (
            <Card key={m.title}>
              <m.icon className={`mb-3 h-7 w-7 ${m.color}`} aria-hidden />
              <h3 className="font-semibold text-slate-900">{m.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{m.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="mb-6 text-xl font-bold text-slate-900">More than a test bank</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {EXTRAS.map((e) => (
            <Link key={e.title} href={e.href} className="group">
              <Card className="flex h-full gap-4 transition group-hover:border-indigo-300">
                <e.icon className="h-8 w-8 shrink-0 text-indigo-600" aria-hidden />
                <div>
                  <h3 className="font-semibold text-slate-900">{e.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{e.text}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
