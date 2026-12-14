import "server-only";
import { z } from "zod";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { aiAgent, aiConfigured, extractJSON, type ToolDef } from "./ai";
import { average, overallBand, roundHalf } from "@/lib/scoring";
import type { CoachReport } from "@/content/types";
import type { Module } from "@/db/schema";

const MODULES: Module[] = ["listening", "reading", "writing", "speaking"];

export const SKILL_LABELS: Record<string, string> = {
  detail: "Finding specific details",
  "main-idea": "Main ideas and headings",
  inference: "Writer's views and NOT GIVEN",
  vocabulary: "Recognising paraphrase",
  "spelling-numbers": "Spelling, numbers and dates",
  distractors: "Avoiding distractors (changed answers)",
};
export const QTYPE_LABELS: Record<string, string> = {
  mcq: "Multiple choice",
  tfng: "True / False / Not Given",
  ynng: "Yes / No / Not Given",
  matching: "Matching (headings, features, endings)",
  gap: "Completion (notes, forms, sentences)",
};

// ---------- Data the agent's tools read ----------

export async function moduleBands(userId: string) {
  const rows = await db
    .select({ module: schema.attempts.module, band: schema.attempts.band, at: schema.attempts.submittedAt })
    .from(schema.attempts)
    .where(eq(schema.attempts.userId, userId))
    .orderBy(asc(schema.attempts.submittedAt));
  const byModule = Object.fromEntries(MODULES.map((m) => [m, [] as { band: number; at: string }[]]));
  for (const r of rows) if (r.band != null) byModule[r.module].push({ band: r.band, at: r.at.toISOString().slice(0, 10) });
  const latest = Object.fromEntries(MODULES.map((m) => [m, byModule[m].at(-1)?.band ?? null])) as Record<Module, number | null>;
  const known = MODULES.map((m) => latest[m]).filter((b): b is number => b != null);
  return { history: byModule, latest, attempts: rows.length, overall: overallBand(known) };
}

export async function accuracyBreakdown(userId: string, module?: "reading" | "listening") {
  const where = module ? and(eq(schema.attempts.userId, userId), eq(schema.attempts.module, module)) : eq(schema.attempts.userId, userId);
  const rows = await db
    .select({
      module: schema.attempts.module,
      qtype: schema.attemptItems.qtype,
      skill: schema.attemptItems.skill,
      total: sql<number>`count(*)::int`,
      correct: sql<number>`sum(case when ${schema.attemptItems.correct} then 1 else 0 end)::int`,
    })
    .from(schema.attemptItems)
    .innerJoin(schema.attempts, eq(schema.attempts.id, schema.attemptItems.attemptId))
    .where(where)
    .groupBy(schema.attempts.module, schema.attemptItems.qtype, schema.attemptItems.skill);
  const roll = (key: "qtype" | "skill") => {
    const map = new Map<string, { module: string; key: string; total: number; correct: number }>();
    for (const r of rows) {
      const k = `${r.module}:${r[key]}`;
      const cur = map.get(k) ?? { module: r.module, key: r[key], total: 0, correct: 0 };
      cur.total += r.total;
      cur.correct += r.correct;
      map.set(k, cur);
    }
    return [...map.values()]
      .map((v) => ({ ...v, label: (key === "qtype" ? QTYPE_LABELS : SKILL_LABELS)[v.key] ?? v.key, accuracy: v.total ? Math.round((v.correct / v.total) * 100) : 0 }))
      .sort((a, b) => a.accuracy - b.accuracy);
  };
  return { byQuestionType: roll("qtype"), bySkill: roll("skill") };
}

async function recentMistakes(userId: string, module: string | undefined, limit: number) {
  const rows = await db
    .select({
      module: schema.attempts.module,
      test: schema.tests.title,
      number: schema.questions.number,
      qtype: schema.attemptItems.qtype,
      skill: schema.attemptItems.skill,
      given: schema.attemptItems.given,
      answer: schema.questions.answer,
      explanation: schema.questions.explanation,
    })
    .from(schema.attemptItems)
    .innerJoin(schema.attempts, eq(schema.attempts.id, schema.attemptItems.attemptId))
    .innerJoin(schema.questions, eq(schema.questions.id, schema.attemptItems.questionId))
    .innerJoin(schema.tests, eq(schema.tests.id, schema.attempts.testId))
    .where(
      and(
        eq(schema.attempts.userId, userId),
        eq(schema.attemptItems.correct, false),
        module === "reading" || module === "listening" ? eq(schema.attempts.module, module) : undefined,
      ),
    )
    .orderBy(desc(schema.attempts.submittedAt))
    .limit(Math.min(limit, 40));
  return rows.map((r) => ({ ...r, given: r.given || "(blank)", correctAnswer: r.answer[0] }));
}

async function criteriaHistory(userId: string, module: "writing" | "speaking") {
  const rows = await db
    .select({ band: schema.attempts.band, criteria: schema.attempts.criteria, feedback: schema.attempts.feedback, at: schema.attempts.submittedAt })
    .from(schema.attempts)
    .where(and(eq(schema.attempts.userId, userId), eq(schema.attempts.module, module)))
    .orderBy(desc(schema.attempts.submittedAt))
    .limit(5);
  return rows.map((r) => ({
    date: r.at.toISOString().slice(0, 10),
    band: r.band,
    criteria: r.criteria,
    improvements: r.feedback?.improvements ?? [],
    sampleCorrections: (r.feedback?.parts ?? []).flatMap((p) => p.corrections ?? []).slice(0, 5),
  }));
}

async function resources(userId: string) {
  const [tests, taken, grammar, topics] = await Promise.all([
    db.select({ slug: schema.tests.slug, title: schema.tests.title, module: schema.tests.module }).from(schema.tests),
    db.selectDistinct({ testId: schema.attempts.testId, slug: schema.tests.slug }).from(schema.attempts).innerJoin(schema.tests, eq(schema.tests.id, schema.attempts.testId)).where(eq(schema.attempts.userId, userId)),
    db.select({ slug: schema.grammarTopics.slug, title: schema.grammarTopics.title }).from(schema.grammarTopics).orderBy(asc(schema.grammarTopics.sort)),
    db.selectDistinct({ topic: schema.vocabWords.topic }).from(schema.vocabWords),
  ]);
  const takenSlugs = new Set(taken.map((t) => t.slug));
  return {
    tests: tests.map((t) => ({ ...t, href: `/tests/${t.slug}`, alreadyTaken: takenSlugs.has(t.slug) })),
    grammar: grammar.map((g) => ({ ...g, href: `/grammar/${g.slug}` })),
    vocabularyTopics: topics.map((t) => ({ topic: t.topic, href: `/vocabulary?topic=${encodeURIComponent(t.topic)}` })),
    accentPractice: { href: "/accent", note: "Talk to British and American English tutors; shadowing drills." },
  };
}

// ---------- The agent ----------

const TOOLS: ToolDef[] = [
  { name: "get_profile", description: "Target band, number of attempts and the latest and historical band for each module.", parameters: { type: "object", properties: {} } },
  {
    name: "get_accuracy_breakdown",
    description: "Accuracy (%) by question type and by skill for Reading and Listening, weakest first.",
    parameters: { type: "object", properties: { module: { type: "string", enum: ["reading", "listening"] } } },
  },
  {
    name: "get_recent_mistakes",
    description: "Recent wrong answers with the student's answer, the correct answer and why.",
    parameters: { type: "object", properties: { module: { type: "string", enum: ["reading", "listening"] }, limit: { type: "integer", minimum: 1, maximum: 40 } } },
  },
  {
    name: "get_criteria_history",
    description: "Writing or Speaking criterion scores, improvement notes and sample corrections from the last 5 attempts.",
    parameters: { type: "object", properties: { module: { type: "string", enum: ["writing", "speaking"] } }, required: ["module"] },
  },
  { name: "list_resources", description: "Tests (and whether already taken), grammar lessons, vocabulary topics and accent practice available on this site, with links.", parameters: { type: "object", properties: {} } },
];

const reportSchema = z.object({
  overview: z.string(),
  estimatedBand: z.number().min(0).max(9).nullable(),
  weakAreas: z
    .array(z.object({ area: z.string(), module: z.string(), severity: z.enum(["high", "medium", "low"]), evidence: z.string(), fix: z.string() }))
    .max(6),
  plan: z.array(z.object({ day: z.string(), tasks: z.array(z.string()).max(4) })).max(7),
  recommended: z.array(z.object({ kind: z.enum(["test", "grammar", "vocabulary", "accent"]), label: z.string(), href: z.string() })).max(8),
});

export async function runCoach(userId: string, targetBand: number): Promise<CoachReport> {
  const trace: string[] = [];
  const run = async (name: string, args: Record<string, unknown>) => {
    switch (name) {
      case "get_profile":
        return { targetBand, ...(await moduleBands(userId)) };
      case "get_accuracy_breakdown":
        return accuracyBreakdown(userId, args.module as "reading" | "listening" | undefined);
      case "get_recent_mistakes":
        return recentMistakes(userId, args.module as string | undefined, Number(args.limit) || 15);
      case "get_criteria_history":
        return criteriaHistory(userId, args.module === "speaking" ? "speaking" : "writing");
      case "list_resources":
        return resources(userId);
      default:
        throw new Error(`Unknown tool ${name}`);
    }
  };

  if (aiConfigured()) {
    try {
      const text = await aiAgent({
        system: `You are an expert IELTS coach. Investigate the student's results with your tools before concluding: start with get_profile, then look at accuracy and mistakes for objective modules they have taken, criteria history for writing/speaking they have taken, and list_resources for links. Be specific: cite numbers (accuracy %, bands, example mistakes) as evidence. Only recommend links returned by list_resources. Prefer tests not yet taken.

When you have enough evidence, reply with ONLY a JSON object (no prose) with keys:
overview (2–3 sentences), estimatedBand (overall band estimate or null if too little data), weakAreas (up to 6, weakest first, each {area, module, severity: high|medium|low, evidence, fix}), plan (a 7-day plan: {day: "Day 1", tasks: [up to 4 short tasks]}), recommended (up to 8 {kind: test|grammar|vocabulary|accent, label, href}).`,
        user: `My target band is ${targetBand}. Analyse my IELTS practice so far and tell me where I am weakest and what to do next.`,
        tools: TOOLS,
        run,
        maxSteps: 8,
        onToolCall: (name, args) => trace.push(Object.keys(args).length ? `${name}(${JSON.stringify(args)})` : `${name}()`),
      });
      const parsed = reportSchema.safeParse(extractJSON(text));
      if (parsed.success) return { ...parsed.data, trace, aiUsed: true };
      console.error("Coach reply did not match the schema:", parsed.error.issues.slice(0, 3));
    } catch (e) {
      console.error("Coach agent failed, using rule-based report:", e);
    }
  }
  return ruleBasedReport(userId, targetBand, trace);
}

/** Works without AI: ranks weak skills and criteria from the same data. */
async function ruleBasedReport(userId: string, targetBand: number, trace: string[]): Promise<CoachReport> {
  const [profile, acc, writing, speaking, res] = await Promise.all([
    moduleBands(userId),
    accuracyBreakdown(userId),
    criteriaHistory(userId, "writing"),
    criteriaHistory(userId, "speaking"),
    resources(userId),
  ]);
  trace.push("rule-based analysis (AI unavailable)");
  const weak: CoachReport["weakAreas"] = [];
  for (const s of acc.bySkill.filter((s) => s.total >= 3 && s.accuracy < 75).slice(0, 3)) {
    weak.push({
      area: s.label,
      module: s.module,
      severity: s.accuracy < 50 ? "high" : "medium",
      evidence: `${s.correct}/${s.total} correct (${s.accuracy}%) in ${s.module}.`,
      fix: SKILL_FIX[s.key] ?? "Review the explanations for each wrong answer and retry similar questions.",
    });
  }
  for (const [module, hist] of [["writing", writing], ["speaking", speaking]] as const) {
    const c = hist[0]?.criteria;
    if (!c) continue;
    const [name, score] = Object.entries(c).sort((a, b) => a[1] - b[1])[0];
    if (score < targetBand) weak.push({ area: name, module, severity: score <= targetBand - 1.5 ? "high" : "medium", evidence: `Latest ${module} ${name}: band ${score} (target ${targetBand}).`, fix: CRITERION_FIX[name] ?? "Study the band descriptors for this criterion and redo the task." });
  }
  for (const m of MODULES) {
    if (profile.latest[m] == null) weak.push({ area: `No ${m} results yet`, module: m, severity: "low", evidence: `You have not taken a ${m} test.`, fix: `Take a ${m} test so the coach can measure it.` });
  }
  const untaken = res.tests.filter((t) => !t.alreadyTaken);
  const known = MODULES.map((m) => profile.latest[m]).filter((b): b is number => b != null);
  return {
    overview: profile.attempts
      ? `You have completed ${profile.attempts} test${profile.attempts === 1 ? "" : "s"}. Your weakest areas are listed below, ranked by how far they are from your target of ${targetBand}.`
      : "You have not taken any tests yet. Start with one test per module so the coach can find your weak areas.",
    estimatedBand: known.length ? roundHalf(average(known)) : null,
    weakAreas: weak.slice(0, 6),
    plan: [
      { day: "Day 1", tasks: [weak[0] ? `Focus: ${weak[0].area}` : "Take a Listening test", "Learn 10 words from Vocabulary"] },
      { day: "Day 2", tasks: ["Take a Reading test", "Review every wrong answer and its explanation"] },
      { day: "Day 3", tasks: ["Write one Task 2 essay", "Grammar lesson: complex sentences"] },
      { day: "Day 4", tasks: ["Speaking test", "Accent practice: 10 minutes with a tutor"] },
      { day: "Day 5", tasks: [weak[1] ? `Focus: ${weak[1].area}` : "Take a Listening test", "Grammar lesson: articles"] },
      { day: "Day 6", tasks: ["Write one Task 1 report", "Review saved words"] },
      { day: "Day 7", tasks: ["Run the coach again to check progress"] },
    ],
    recommended: [
      ...untaken.slice(0, 4).map((t) => ({ kind: "test" as const, label: t.title, href: t.href })),
      ...res.grammar.slice(0, 2).map((g) => ({ kind: "grammar" as const, label: g.title, href: g.href })),
      { kind: "accent" as const, label: "Accent practice", href: "/accent" },
    ],
    trace,
    aiUsed: false,
  };
}

const SKILL_FIX: Record<string, string> = {
  detail: "Underline key words in each question, scan for names, numbers and capital letters, then read that sentence closely.",
  "main-idea": "Read the first and last sentence of each paragraph before choosing a heading; ignore headings that match only one detail.",
  inference: "For NOT GIVEN, ask: does the passage say anything about this exact claim? If it only mentions the topic, the answer is NOT GIVEN.",
  vocabulary: "Questions rarely repeat the passage's words. Build synonym lists (e.g. abandoned = left) from every mistake.",
  "spelling-numbers": "Practise dictation of names, addresses and dates; check plurals and spelling before you move on.",
  distractors: "Speakers often change their minds. Wait for words like 'actually', 'no, sorry' or 'it used to be' before you write.",
};

const CRITERION_FIX: Record<string, string> = {
  "Task Achievement / Response": "Answer every part of the question and state your position clearly in the introduction and conclusion. For Task 1, always write an overview.",
  "Coherence & Cohesion": "One central idea per paragraph; use a range of linking words without overusing 'moreover' and 'furthermore'.",
  "Lexical Resource": "Learn topic vocabulary with collocations and paraphrase the question instead of copying it.",
  "Grammatical Range & Accuracy": "Use a mix of complex sentences and check articles, subject–verb agreement and tenses.",
  "Fluency & Coherence": "Extend each answer with a reason and an example; practise speaking for 2 minutes without stopping.",
  Pronunciation: "Shadow native speakers on the Accent page and practise word stress and sentence rhythm.",
};
