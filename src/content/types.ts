// Shapes of the mock-test content. Seed files in src/content use these with answers
// included (SeedQuestion); the database copy sent to the browser has no answers.

/** How a question is answered and marked. */
export type QType =
  | "mcq" // pick one letter from options
  | "tfng" // TRUE / FALSE / NOT GIVEN
  | "ynng" // YES / NO / NOT GIVEN
  | "matching" // pick one letter from a shared list (headings, features, endings)
  | "gap"; // type a word or number (sentence, note, table, form completion)

/** Skill tags the coach groups mistakes by. */
export type Skill =
  | "detail" // locating specific information
  | "main-idea" // gist, headings, paragraph purpose
  | "inference" // writer's view, implied meaning, NOT GIVEN traps
  | "vocabulary" // paraphrase and synonym recognition
  | "spelling-numbers" // listening: spelling names, numbers, dates
  | "distractors"; // listening: speaker corrects or changes information

export interface Question {
  n: number;
  type: QType;
  prompt: string;
  /** For mcq: option texts in order, shown as A, B, C... */
  options?: string[];
}

export interface SeedQuestion extends Question {
  /** Accepted answers. For letter and TFNG answers, one value; for gaps, all accepted spellings. */
  answer: string[];
  skill: Skill;
  explanation: string;
}

export interface QuestionGroup<Q = Question> {
  instructions: string;
  /** Shared option list for matching questions, shown as A, B, C... or as given labels. */
  choices?: { label: string; text: string }[];
  /** Word limit for gap questions, such as "NO MORE THAN TWO WORDS AND/OR A NUMBER". */
  wordLimit?: string;
  questions: Q[];
}

export interface ReadingSection<Q = Question> {
  title: string;
  paragraphs: { label?: string; text: string }[];
  groups: QuestionGroup<Q>[];
}

export type Voice = "en-GB" | "en-US" | "en-AU";

export interface ListeningSection<Q = Question> {
  title: string;
  context: string;
  /** Spoken by the browser's text-to-speech, one line per turn. */
  script: { speaker: string; voice: Voice; gender: "female" | "male"; text: string }[];
  groups: QuestionGroup<Q>[];
}

export interface WritingTask {
  task: 1 | 2;
  prompt: string;
  minWords: number;
  minutes: number;
  /** Task 1 data, drawn as a chart or table on the page. */
  chart?: {
    kind: "bar" | "line" | "table";
    title: string;
    unit: string;
    labels: string[];
    series: { name: string; values: number[] }[];
  };
}

export interface SpeakingPart {
  part: 1 | 2 | 3;
  title: string;
  questions: string[];
  cueCard?: { topic: string; points: string[]; prepSeconds: number; talkSeconds: number };
}

export type TestContent<Q = Question> =
  | { module: "reading"; sections: ReadingSection<Q>[] }
  | { module: "listening"; sections: ListeningSection<Q>[] }
  | { module: "writing"; tasks: WritingTask[] }
  | { module: "speaking"; parts: SpeakingPart[] };

export interface SeedTest {
  slug: string;
  title: string;
  description: string;
  difficulty: "standard" | "hard";
  durationMin: number;
  content: TestContent<SeedQuestion>;
}

/** Band scores for the four criteria of Writing or Speaking. */
export interface CriteriaScores {
  /** Writing: Task Achievement / Task Response. Speaking: Fluency and Coherence. */
  [criterion: string]: number;
}

export interface AttemptFeedback {
  summary: string;
  strengths: string[];
  improvements: string[];
  /** Writing: per task. Speaking: per part. */
  parts?: { label: string; band: number; criteria: CriteriaScores; comments: string[]; corrections?: { original: string; better: string; why: string }[] }[];
  /** Set when the score could not be produced by AI and a rough estimate was used instead. */
  estimated?: boolean;
}

export interface CoachReport {
  overview: string;
  estimatedBand: number | null;
  weakAreas: { area: string; module: string; severity: "high" | "medium" | "low"; evidence: string; fix: string }[];
  plan: { day: string; tasks: string[] }[];
  recommended: { kind: "test" | "grammar" | "vocabulary" | "accent"; label: string; href: string }[];
  /** Tool calls the agent made, shown so the student can see what was looked at. */
  trace: string[];
  aiUsed: boolean;
}
