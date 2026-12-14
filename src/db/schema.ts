import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { AttemptFeedback, CoachReport, CriteriaScores, TestContent } from "@/content/types";

export const moduleEnum = pgEnum("module", ["reading", "listening", "writing", "speaking"]);
export type Module = (typeof moduleEnum.enumValues)[number];

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  targetBand: real("target_band").notNull().default(7),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  // SHA-256 of the cookie token; the token itself is never stored.
  id: text("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

/** One mock test for one module. `content` holds everything the test page shows, without answers. */
export const tests = pgTable("tests", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  module: moduleEnum("module").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  difficulty: text("difficulty").notNull().default("standard"),
  durationMin: integer("duration_min").notNull(),
  content: jsonb("content").$type<TestContent>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Answer key for reading and listening questions, kept apart from the content sent to the browser. */
export const questions = pgTable(
  "questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    testId: uuid("test_id")
      .notNull()
      .references(() => tests.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    qtype: text("qtype").notNull(),
    skill: text("skill").notNull(),
    answer: jsonb("answer").$type<string[]>().notNull(),
    explanation: text("explanation").notNull().default(""),
  },
  (t) => [uniqueIndex("questions_test_number").on(t.testId, t.number)],
);

export const attempts = pgTable(
  "attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    testId: uuid("test_id")
      .notNull()
      .references(() => tests.id, { onDelete: "cascade" }),
    module: moduleEnum("module").notNull(),
    answers: jsonb("answers").$type<Record<string, string>>().notNull(),
    rawScore: integer("raw_score"),
    maxScore: integer("max_score"),
    band: real("band"),
    criteria: jsonb("criteria").$type<CriteriaScores>(),
    feedback: jsonb("feedback").$type<AttemptFeedback>(),
    durationSec: integer("duration_sec"),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("attempts_user").on(t.userId, t.submittedAt)],
);

/** One row per marked question, so the coach can find weak question types and skills. */
export const attemptItems = pgTable(
  "attempt_items",
  {
    id: serial("id").primaryKey(),
    attemptId: uuid("attempt_id")
      .notNull()
      .references(() => attempts.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    qtype: text("qtype").notNull(),
    skill: text("skill").notNull(),
    given: text("given").notNull(),
    correct: boolean("correct").notNull(),
  },
  (t) => [index("attempt_items_attempt").on(t.attemptId)],
);

/** Band-scored Task 2 essays from the CC BY 4.0 Hugging Face dataset chillies/ielts-writing-task2-essays. */
export const referenceEssays = pgTable(
  "reference_essays",
  {
    id: text("id").primaryKey(),
    topic: text("topic").notNull(),
    question: text("question").notNull(),
    essay: text("essay").notNull(),
    overall: real("overall").notNull(),
    taskResponse: real("task_response").notNull(),
    coherence: real("coherence").notNull(),
    lexical: real("lexical").notNull(),
    grammar: real("grammar").notNull(),
  },
  (t) => [index("reference_essays_band").on(t.overall)],
);

export const vocabWords = pgTable("vocab_words", {
  id: serial("id").primaryKey(),
  word: text("word").notNull().unique(),
  pos: text("pos").notNull(),
  definition: text("definition").notNull(),
  example: text("example").notNull(),
  topic: text("topic").notNull(),
  level: text("level").notNull(),
  synonyms: jsonb("synonyms").$type<string[]>().notNull().default([]),
});

export const savedWords = pgTable(
  "saved_words",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    wordId: integer("word_id")
      .notNull()
      .references(() => vocabWords.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.wordId] })],
);

export const grammarTopics = pgTable("grammar_topics", {
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  level: text("level").notNull(),
  summary: text("summary").notNull(),
  body: jsonb("body").$type<string[]>().notNull(),
  examples: jsonb("examples").$type<{ right: string; wrong?: string; note?: string }[]>().notNull(),
  quiz: jsonb("quiz").$type<{ q: string; options: string[]; answer: number; why: string }[]>().notNull(),
  ieltsUse: text("ielts_use").notNull(),
  sort: integer("sort").notNull().default(0),
});

export const coachReports = pgTable(
  "coach_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    report: jsonb("report").$type<CoachReport>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("coach_reports_user").on(t.userId, t.createdAt)],
);

// ---------- Full English dictionary ----------
// Imported from Open English WordNet (CC BY 4.0), https://en-word.net, by scripts/import-dictionary.mts.

/** One headword, such as "run" or "ice cream". Lookups use `lower`. */
export const dictEntries = pgTable(
  "dict_entries",
  {
    id: serial("id").primaryKey(),
    lemma: text("lemma").notNull().unique(),
    lower: text("lower").notNull(),
    /** IPA per part of speech; variety is "GB", "US" or absent when both accents agree. */
    pronunciations: jsonb("pronunciations").$type<{ pos: string; ipa: string; variety?: string }[]>().notNull().default([]),
    /** Irregular inflected forms, such as "ran" and "running" for "run". */
    forms: jsonb("forms").$type<string[]>().notNull().default([]),
  },
  (t) => [
    index("dict_entries_lower").on(t.lower.op("text_pattern_ops")),
    index("dict_entries_trgm").using("gin", t.lower.op("gin_trgm_ops")),
  ],
);

/** A meaning shared by several words (a WordNet synset). */
export const dictSynsets = pgTable("dict_synsets", {
  id: text("id").primaryKey(),
  pos: text("pos").notNull(),
  /** Topic group, such as noun.food or verb.motion. */
  category: text("category").notNull(),
  definition: text("definition").notNull(),
  examples: jsonb("examples").$type<string[]>().notNull().default([]),
  /** All words with this meaning: the synonyms. */
  members: jsonb("members").$type<string[]>().notNull().default([]),
});

/** One meaning of one word, in the dictionary's order. */
export const dictSenses = pgTable(
  "dict_senses",
  {
    id: serial("id").primaryKey(),
    entryId: integer("entry_id")
      .notNull()
      .references(() => dictEntries.id, { onDelete: "cascade" }),
    synsetId: text("synset_id")
      .notNull()
      .references(() => dictSynsets.id, { onDelete: "cascade" }),
    pos: text("pos").notNull(),
    ord: integer("ord").notNull(),
    examples: jsonb("examples").$type<string[]>().notNull().default([]),
    antonyms: jsonb("antonyms").$type<string[]>().notNull().default([]),
  },
  (t) => [index("dict_senses_entry").on(t.entryId, t.ord)],
);

/** Inflected forms pointing to their headword, so "ran" finds "run". */
export const dictForms = pgTable(
  "dict_forms",
  {
    form: text("form").notNull(),
    entryId: integer("entry_id")
      .notNull()
      .references(() => dictEntries.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.form, t.entryId] })],
);
