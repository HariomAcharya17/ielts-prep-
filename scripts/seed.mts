// Loads the mock tests, answer keys, vocabulary and grammar lessons into Neon.
// Run with: npm run db:seed   (safe to run again; it updates rows in place)
import { sql } from "drizzle-orm";
import { connect } from "../src/db/connect";
import * as s from "../src/db/schema";
import { readingTests } from "../src/content/reading";
import { listeningTests } from "../src/content/listening";
import { speakingTests, writingTests } from "../src/content/writing-speaking";
import { vocabulary } from "../src/content/vocabulary";
import { grammar } from "../src/content/grammar";
import type { Question, QuestionGroup, SeedQuestion, SeedTest, TestContent } from "../src/content/types";

/** Removes answers, skills and explanations so the stored content is safe to send to the browser. */
function publicGroups(groups: QuestionGroup<SeedQuestion>[]): QuestionGroup<Question>[] {
  return groups.map((g) => ({
    ...g,
    questions: g.questions.map(({ n, type, prompt, options }) => ({ n, type, prompt, ...(options ? { options } : {}) })),
  }));
}

function split(test: SeedTest): { content: TestContent; keys: SeedQuestion[] } {
  const c = test.content;
  if (c.module === "reading") {
    return {
      content: { module: "reading", sections: c.sections.map((sec) => ({ ...sec, groups: publicGroups(sec.groups) })) },
      keys: c.sections.flatMap((sec) => sec.groups.flatMap((g) => g.questions)),
    };
  }
  if (c.module === "listening") {
    return {
      content: { module: "listening", sections: c.sections.map((sec) => ({ ...sec, groups: publicGroups(sec.groups) })) },
      keys: c.sections.flatMap((sec) => sec.groups.flatMap((g) => g.questions)),
    };
  }
  return { content: c, keys: [] };
}

function check(test: SeedTest, keys: SeedQuestion[]) {
  const nums = keys.map((k) => k.n);
  if (new Set(nums).size !== nums.length) throw new Error(`${test.slug}: duplicate question numbers`);
  for (const k of keys) {
    if (!k.answer.length) throw new Error(`${test.slug} Q${k.n}: no answer`);
    if (k.type === "mcq" && k.options && !k.answer.every((a) => a.charCodeAt(0) - 65 < k.options!.length))
      throw new Error(`${test.slug} Q${k.n}: answer letter out of range`);
  }
}

const { db, close } = connect();
const all = [...readingTests, ...listeningTests, ...writingTests, ...speakingTests];

for (const test of all) {
  const { content, keys } = split(test);
  check(test, keys);
  const [row] = await db
    .insert(s.tests)
    .values({ slug: test.slug, module: content.module, title: test.title, description: test.description, difficulty: test.difficulty, durationMin: test.durationMin, content })
    .onConflictDoUpdate({
      target: s.tests.slug,
      set: { title: test.title, description: test.description, difficulty: test.difficulty, durationMin: test.durationMin, content },
    })
    .returning({ id: s.tests.id });
  for (const k of keys) {
    await db
      .insert(s.questions)
      .values({ testId: row.id, number: k.n, qtype: k.type, skill: k.skill, answer: k.answer, explanation: k.explanation })
      .onConflictDoUpdate({
        target: [s.questions.testId, s.questions.number],
        set: { qtype: k.type, skill: k.skill, answer: k.answer, explanation: k.explanation },
      });
  }
  console.log(`${test.slug}: ${keys.length || "no"} answer keys`);
}

for (const v of vocabulary) {
  await db
    .insert(s.vocabWords)
    .values(v)
    .onConflictDoUpdate({ target: s.vocabWords.word, set: { pos: v.pos, definition: v.definition, example: v.example, topic: v.topic, level: v.level, synonyms: v.synonyms } });
}
console.log(`${vocabulary.length} vocabulary words`);

for (const [i, g] of grammar.entries()) {
  const values = { ...g, sort: i };
  await db.insert(s.grammarTopics).values(values).onConflictDoUpdate({ target: s.grammarTopics.slug, set: values });
}
console.log(`${grammar.length} grammar lessons`);

const [{ essays }] = await db.select({ essays: sql<number>`count(*)::int` }).from(s.referenceEssays);
console.log(`${essays} reference essays (run npm run db:import-essays to load them)`);
await close();
