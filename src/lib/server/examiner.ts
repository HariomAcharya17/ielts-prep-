import "server-only";
import { z } from "zod";
import { and, between, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { aiConfigured, aiJSON } from "./ai";
import { average, roundHalf, wordCount } from "@/lib/scoring";
import type { AttemptFeedback, CriteriaScores, SpeakingPart, WritingTask } from "@/content/types";

// Summaries of the public IELTS band descriptors, in our own words. The official
// descriptors are at ielts.org; these keep the examiner prompt short.
const WRITING_RUBRIC = `IELTS Writing is marked on four equally weighted criteria, each 0–9 in half bands.
Task Achievement (Task 1) / Task Response (Task 2):
- 9: fully addresses all parts; fully developed position (T2) or clear overview with well-selected key features (T1).
- 7: addresses all parts; clear position throughout (T2); clear overview, key features highlighted (T1); main ideas extended and supported, though some may over-generalise.
- 6: addresses all parts, though some more fully than others; relevant position but conclusions may be unclear or repetitive; T1 overview present, some details irrelevant or inaccurate.
- 5: addresses the task only partly; position not always clear; T1 no clear overview, mechanical recounting of detail; limited development.
- 4: minimal or tangential response; position unclear.
Under-length answers (T1 < 150 words, T2 < 250 words) are penalised on this criterion.
Coherence and Cohesion:
- 9: cohesion attracts no attention; skilful paragraphing. 7: logical progression, range of cohesive devices with some over/under-use, clear central topic in each paragraph.
- 6: coherent overall, cohesive devices used but may be faulty or mechanical, paragraphing not always logical. 5: some organisation but lacks progression, inadequate or overused linking, may lack paragraphs.
Lexical Resource:
- 9: wide range, natural and sophisticated, rare minor slips. 7: sufficient range for flexibility and precision, some less common items, awareness of style and collocation, occasional errors in word choice/spelling.
- 6: adequate range, attempts less common vocabulary with some inaccuracy, errors in spelling/word formation do not impede meaning. 5: limited range, noticeable errors that may cause difficulty.
Grammatical Range and Accuracy:
- 9: wide range, full flexibility and accuracy. 7: variety of complex structures, frequent error-free sentences, good control with a few errors.
- 6: mix of simple and complex forms, some errors that rarely reduce communication. 5: limited range, attempts complex sentences but these tend to be less accurate than simple ones, frequent errors.`;

const SPEAKING_RUBRIC = `IELTS Speaking is marked on four equally weighted criteria, each 0–9 in half bands.
Fluency and Coherence: 7 = speaks at length without noticeable effort, some hesitation, flexible discourse markers. 6 = willing to speak at length, some loss of coherence from repetition or hesitation. 5 = keeps going but relies on repetition and slow speech, overuses some connectives.
Lexical Resource: 7 = flexible vocabulary on various topics, some less common and idiomatic items, effective paraphrase. 6 = wide enough vocabulary to discuss topics at length, generally effective paraphrase. 5 = manages familiar topics, limited flexibility.
Grammatical Range and Accuracy: 7 = range of complex structures with some flexibility, frequent error-free sentences. 6 = mix of simple and complex, errors frequent in complex structures but rarely impede. 5 = basic forms reasonably accurate, limited complex structures with errors.
Pronunciation: 7 = easy to understand, range of features with some lapses. 6 = range of features with mixed control, generally understood. 5 = shows some features of 6 and some of 4.`;

const band = z.number().min(0).max(9);
const correction = z.object({ original: z.string(), better: z.string(), why: z.string() });

const writingReply = z.object({
  criteria: z.object({ task: band, coherence: band, lexical: band, grammar: band }),
  comments: z.array(z.string()).min(1).max(6),
  corrections: z.array(correction).max(8),
  strengths: z.array(z.string()).max(4),
  improvements: z.array(z.string()).max(4),
});

const speakingReply = z.object({
  criteria: z.object({ fluency: band, lexical: band, grammar: band, pronunciation: band }),
  parts: z.array(z.object({ part: z.number(), comments: z.array(z.string()).max(4) })).max(3),
  corrections: z.array(correction).max(8),
  summary: z.string(),
  strengths: z.array(z.string()).max(4),
  improvements: z.array(z.string()).max(4),
});

const halfBand = (n: number) => Math.round(n * 2) / 2;
/** A writing task's band: the average of its four criteria, rounded down to a half band. */
const taskBand = (c: number[]) => Math.floor(average(c) * 2) / 2;

/** Short excerpts of dataset essays near a few band levels, to anchor the marker's scale. */
async function calibrationEssays(): Promise<string> {
  const picks: string[] = [];
  for (const [lo, hi] of [[5, 5.5], [6.5, 6.5], [8, 8.5]] as const) {
    const [row] = await db
      .select({ q: schema.referenceEssays.question, e: schema.referenceEssays.essay, o: schema.referenceEssays.overall })
      .from(schema.referenceEssays)
      .where(and(between(schema.referenceEssays.overall, lo, hi), sql`length(${schema.referenceEssays.essay}) between 1200 and 2200`))
      .orderBy(sql`random()`)
      .limit(1);
    if (row) picks.push(`[Overall band ${row.o}] Question: ${row.q}\nEssay (excerpt): ${row.e.slice(0, 900)}…`);
  }
  return picks.join("\n\n");
}

function chartAsText(task: WritingTask): string {
  const c = task.chart;
  if (!c) return "";
  const rows = c.series.map((s) => `${s.name}: ${s.values.map((v, i) => `${c.labels[i]}=${v}`).join(", ")}`).join("\n");
  return `\nChart data (${c.title}, unit ${c.unit}):\n${rows}`;
}

/** Rough estimate used only when AI is unavailable: length, variety of words and sentence length. */
function heuristicWriting(text: string, min: number): number[] {
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  const variety = words.length ? new Set(words).size / words.length : 0;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim()).length || 1;
  const lengthScore = Math.min(1, words.length / min);
  // Length only counts when the words vary: repeated or copied text stays near band 4.
  const base = 3 + lengthScore * (1 + 10 * Math.min(0.3, Math.max(0, variety - 0.3)));
  const avgLen = words.length / sentences;
  const grammar = base + (avgLen > 14 && avgLen < 28 ? 0.5 : 0);
  return [base, base, base + 0.3, grammar].map((n) => halfBand(Math.min(7, Math.max(3, n))));
}

export async function markWriting(tasks: WritingTask[], answers: Record<string, string>): Promise<{ band: number; criteria: CriteriaScores; feedback: AttemptFeedback }> {
  const ai = aiConfigured();
  const calibration = ai ? await calibrationEssays().catch(() => "") : "";
  const parts: NonNullable<AttemptFeedback["parts"]> = [];
  const strengths: string[] = [];
  const improvements: string[] = [];
  let estimated = !ai;

  for (const task of tasks) {
    const text = (answers[`task${task.task}`] ?? "").trim();
    const words = wordCount(text);
    let scores: number[];
    let comments: string[];
    let corrections: { original: string; better: string; why: string }[] = [];

    if (words < 20) {
      scores = [1, 1, 1, 1];
      comments = ["Too little was written to assess. Aim for at least " + task.minWords + " words."];
    } else if (ai) {
      try {
        const r = await aiJSON({
          system: `You are a certified, strict but fair IELTS Academic Writing examiner. Mark exactly as a real examiner would, using the band descriptors below. Do not inflate scores: most candidates score 5 to 7.\n\n${WRITING_RUBRIC}\n\n${calibration ? `Calibration examples from a public dataset of scored Task 2 essays (scores are approximate; use them only to anchor your scale):\n${calibration}` : ""}`,
          user: `Writing Task ${task.task}. Required minimum: ${task.minWords} words. Candidate wrote ${words} words.\n\nTask prompt:\n${task.prompt}${chartAsText(task)}\n\nCandidate's answer:\n"""\n${text}\n"""\n\nGive each criterion a band (whole or half). 'task' is Task Achievement for Task 1 or Task Response for Task 2. In comments, quote the candidate's own words as evidence. In corrections, give up to 8 of the most important errors with a corrected version and a short reason.`,
          schema: writingReply,
        });
        scores = [r.criteria.task, r.criteria.coherence, r.criteria.lexical, r.criteria.grammar].map(halfBand);
        comments = r.comments;
        corrections = r.corrections;
        strengths.push(...r.strengths.map((s) => `Task ${task.task}: ${s}`));
        improvements.push(...r.improvements.map((s) => `Task ${task.task}: ${s}`));
      } catch (e) {
        console.error("Writing marking failed, using estimate:", e);
        estimated = true;
        scores = heuristicWriting(text, task.minWords);
        comments = ["AI marking was unavailable, so this is a rough estimate based on length and word variety."];
      }
    } else {
      scores = heuristicWriting(text, task.minWords);
      comments = ["This is a rough estimate based on length and word variety. Add a GROQ_API_KEY for full examiner-style marking."];
    }
    if (words >= 20 && words < task.minWords) comments.unshift(`Under length: ${words} of ${task.minWords} words. Real examiners penalise this under Task ${task.task === 1 ? "Achievement" : "Response"}.`);
    parts.push({
      label: `Task ${task.task}`,
      band: taskBand(scores),
      criteria: { [task.task === 1 ? "Task Achievement" : "Task Response"]: scores[0], "Coherence & Cohesion": scores[1], "Lexical Resource": scores[2], "Grammatical Range & Accuracy": scores[3] },
      comments,
      corrections,
    });
  }

  // Task 2 counts twice as much as Task 1.
  const t1 = parts.find((p) => p.label === "Task 1")?.band ?? 0;
  const t2 = parts.find((p) => p.label === "Task 2")?.band ?? 0;
  const overall = roundHalf((t1 + 2 * t2) / 3);
  const keys = ["Coherence & Cohesion", "Lexical Resource", "Grammatical Range & Accuracy"];
  const criteria: CriteriaScores = {
    "Task Achievement / Response": roundHalf(average(parts.map((p) => Object.values(p.criteria)[0]))),
    ...Object.fromEntries(keys.map((k) => [k, roundHalf(average(parts.map((p) => p.criteria[k])))])),
  };
  return {
    band: overall,
    criteria,
    feedback: {
      summary: `Estimated Writing band ${overall} (Task 1: ${t1}, Task 2: ${t2}; Task 2 counts double).`,
      strengths: strengths.slice(0, 5),
      improvements: improvements.slice(0, 6),
      parts,
      estimated,
    },
  };
}

export interface SpeakingAnswer {
  part: number;
  question: string;
  transcript: string;
  seconds: number;
  /** Average speech-recognition confidence, 0–1, when the browser reports it. */
  confidence?: number;
}

function heuristicSpeaking(answers: SpeakingAnswer[]): number[] {
  const words = answers.reduce((n, a) => n + wordCount(a.transcript), 0);
  const secs = answers.reduce((n, a) => n + a.seconds, 0) || 1;
  const wpm = (words / secs) * 60;
  const all = answers.map((a) => a.transcript).join(" ").toLowerCase().match(/[a-z']+/g) ?? [];
  const variety = all.length ? new Set(all).size / all.length : 0;
  const fluency = 4 + Math.min(2.5, wpm / 50);
  const lexical = 4 + Math.min(2.5, variety * 4);
  const conf = average(answers.map((a) => a.confidence ?? 0.8));
  return [fluency, lexical, (fluency + lexical) / 2, 4 + conf * 2.5].map((n) => halfBand(Math.min(7, Math.max(3, n))));
}

export async function markSpeaking(parts: SpeakingPart[], answers: SpeakingAnswer[]): Promise<{ band: number; criteria: CriteriaScores; feedback: AttemptFeedback }> {
  const totalWords = answers.reduce((n, a) => n + wordCount(a.transcript), 0);
  const names = ["Fluency & Coherence", "Lexical Resource", "Grammatical Range & Accuracy", "Pronunciation"];
  const build = (scores: number[], fb: Omit<AttemptFeedback, "parts"> & { partComments?: Map<number, string[]>; corrections?: { original: string; better: string; why: string }[] }) => {
    const b = roundHalf(average(scores));
    const criteria = Object.fromEntries(names.map((n, i) => [n, scores[i]]));
    return {
      band: b,
      criteria,
      feedback: {
        summary: fb.summary,
        strengths: fb.strengths,
        improvements: fb.improvements,
        estimated: fb.estimated,
        parts: parts.map((p, i) => ({
          label: `Part ${p.part}`,
          band: b,
          criteria: {},
          comments: fb.partComments?.get(p.part) ?? [],
          ...(i === 0 && fb.corrections ? { corrections: fb.corrections } : {}),
        })),
      },
    };
  };

  if (totalWords < 30) {
    return build([2, 2, 2, 2], { summary: "Too little speech was recorded to assess. Check that your microphone is allowed and speak for longer.", strengths: [], improvements: ["Answer each question with at least two or three full sentences."], estimated: true });
  }

  const transcript = answers
    .map((a) => `[Part ${a.part}] Examiner: ${a.question}\nCandidate (${a.seconds}s${a.confidence ? `, recogniser confidence ${a.confidence.toFixed(2)}` : ""}): ${a.transcript || "(no answer)"}`)
    .join("\n\n");

  if (aiConfigured()) {
    try {
      const r = await aiJSON({
        system: `You are a certified IELTS Speaking examiner. You receive a speech-recognition transcript, so punctuation and some words may be recognition errors: do not penalise grammar for missing punctuation. Pronunciation can only be estimated from recogniser confidence and how many words were recognised correctly; say so in your comments. Do not inflate scores.\n\n${SPEAKING_RUBRIC}`,
          user: `Transcript of the full test:\n\n${transcript}\n\nScore each criterion (whole or half band). Give 2–4 comments per part, quoting the candidate. Give up to 8 corrections of real language errors (not recognition errors).`,
        schema: speakingReply,
      });
      const scores = [r.criteria.fluency, r.criteria.lexical, r.criteria.grammar, r.criteria.pronunciation].map(halfBand);
      return build(scores, {
        summary: r.summary,
        strengths: r.strengths,
        improvements: r.improvements,
        partComments: new Map(r.parts.map((p) => [p.part, p.comments])),
        corrections: r.corrections,
      });
    } catch (e) {
      console.error("Speaking marking failed, using estimate:", e);
    }
  }
  const scores = heuristicSpeaking(answers);
  return build(scores, {
    summary: "Rough estimate from speaking speed, word variety and recogniser confidence. Add a GROQ_API_KEY for examiner-style marking.",
    strengths: [],
    improvements: ["Extend answers with reasons and examples.", "Use a wider range of vocabulary and linking phrases."],
    estimated: true,
  });
}
