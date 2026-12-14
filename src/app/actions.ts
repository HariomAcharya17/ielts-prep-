"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, isUniqueViolation, schema } from "@/db";
import { assertUser, createSession, destroySession } from "@/lib/server/auth";
import { burnPasswordCheck, hashPassword, verifyPassword } from "@/lib/server/password";
import { markSpeaking, markWriting, type SpeakingAnswer } from "@/lib/server/examiner";
import { runCoach } from "@/lib/server/coach";
import { isCorrect, rawToBand } from "@/lib/scoring";

export interface FormState {
  error?: string;
}

const safeNext = (next: FormDataEntryValue | null) => {
  const s = typeof next === "string" ? next : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/dashboard";
};

const signupSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters for your password.").max(200),
  targetBand: z.coerce.number().min(4).max(9),
});

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, password, targetBand } = parsed.data;
  let userId: string;
  try {
    const [u] = await db.insert(schema.users).values({ name, email, passwordHash: await hashPassword(password), targetBand }).returning({ id: schema.users.id });
    userId = u.id;
  } catch (e) {
    if (isUniqueViolation(e)) return { error: "An account with this email already exists. Sign in instead." };
    throw e;
  }
  await createSession(userId);
  redirect(safeNext(form.get("next")));
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (!user) {
    await burnPasswordCheck(password);
    return { error: "Email or password is incorrect." };
  }
  if (!(await verifyPassword(password, user.passwordHash))) return { error: "Email or password is incorrect." };
  await createSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function updateTargetBand(band: number) {
  const user = await assertUser();
  if (!(band >= 4 && band <= 9) || (band * 2) % 1 !== 0) return;
  await db.update(schema.users).set({ targetBand: band }).where(eq(schema.users.id, user.id));
  revalidatePath("/dashboard");
}

async function loadTest(slug: string) {
  const [test] = await db.select().from(schema.tests).where(eq(schema.tests.slug, slug)).limit(1);
  if (!test) throw new Error("Test not found.");
  return test;
}

const answersSchema = z.record(z.string(), z.string().max(5000));
const duration = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.min(Math.round(n), 4 * 3600)) : null);

/** Marks a Reading or Listening test against the answer key and stores every item. */
export async function submitObjective(slug: string, rawAnswers: Record<string, string>, durationSec: number): Promise<{ attemptId: string }> {
  const user = await assertUser();
  const answers = answersSchema.parse(rawAnswers);
  const test = await loadTest(slug);
  if (test.module !== "reading" && test.module !== "listening") throw new Error("Not an objective test.");
  const keys = await db.select().from(schema.questions).where(eq(schema.questions.testId, test.id));
  const marked = keys.map((k) => ({ k, given: (answers[String(k.number)] ?? "").trim().slice(0, 200), correct: isCorrect(answers[String(k.number)], k.answer) }));
  const correct = marked.filter((m) => m.correct).length;
  const band = rawToBand(test.module, correct, keys.length);

  const attemptId = await db.transaction(async (tx) => {
    const [a] = await tx
      .insert(schema.attempts)
      .values({ userId: user.id, testId: test.id, module: test.module, answers, rawScore: correct, maxScore: keys.length, band, durationSec: duration(durationSec) })
      .returning({ id: schema.attempts.id });
    if (marked.length) {
      await tx.insert(schema.attemptItems).values(marked.map((m) => ({ attemptId: a.id, questionId: m.k.id, qtype: m.k.qtype, skill: m.k.skill, given: m.given, correct: m.correct })));
    }
    return a.id;
  });
  revalidatePath("/dashboard");
  return { attemptId };
}

export async function submitWriting(slug: string, rawAnswers: Record<string, string>, durationSec: number): Promise<{ attemptId: string }> {
  const user = await assertUser();
  const answers = answersSchema.parse(rawAnswers);
  const test = await loadTest(slug);
  if (test.content.module !== "writing") throw new Error("Not a writing test.");
  const { band, criteria, feedback } = await markWriting(test.content.tasks, answers);
  const [a] = await db
    .insert(schema.attempts)
    .values({ userId: user.id, testId: test.id, module: "writing", answers, band, criteria, feedback, durationSec: duration(durationSec) })
    .returning({ id: schema.attempts.id });
  revalidatePath("/dashboard");
  return { attemptId: a.id };
}

const speakingSchema = z
  .array(
    z.object({
      part: z.number().int().min(1).max(3),
      question: z.string().max(500),
      transcript: z.string().max(8000),
      seconds: z.number().min(0).max(600),
      confidence: z.number().min(0).max(1).optional(),
    }),
  )
  .max(30);

export async function submitSpeaking(slug: string, raw: SpeakingAnswer[], durationSec: number): Promise<{ attemptId: string }> {
  const user = await assertUser();
  const answers = speakingSchema.parse(raw);
  const test = await loadTest(slug);
  if (test.content.module !== "speaking") throw new Error("Not a speaking test.");
  const { band, criteria, feedback } = await markSpeaking(test.content.parts, answers);
  const stored = Object.fromEntries(answers.map((a, i) => [`${i + 1}. [Part ${a.part}] ${a.question}`, a.transcript]));
  const [a] = await db
    .insert(schema.attempts)
    .values({ userId: user.id, testId: test.id, module: "speaking", answers: stored, band, criteria, feedback, durationSec: duration(durationSec) })
    .returning({ id: schema.attempts.id });
  revalidatePath("/dashboard");
  return { attemptId: a.id };
}

export async function generateCoachReport(): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await assertUser();
  try {
    const report = await runCoach(user.id, user.targetBand);
    await db.insert(schema.coachReports).values({ userId: user.id, report });
  } catch (e) {
    console.error("Coach failed:", e);
    return { ok: false, error: "The coach could not finish. Please try again in a minute." };
  }
  revalidatePath("/coach");
  return { ok: true };
}

export async function toggleSavedWord(wordId: number): Promise<{ saved: boolean }> {
  const user = await assertUser();
  const where = and(eq(schema.savedWords.userId, user.id), eq(schema.savedWords.wordId, wordId));
  const [existing] = await db.select().from(schema.savedWords).where(where).limit(1);
  if (existing) {
    await db.delete(schema.savedWords).where(where);
    return { saved: false };
  }
  await db.insert(schema.savedWords).values({ userId: user.id, wordId }).onConflictDoNothing();
  return { saved: true };
}
