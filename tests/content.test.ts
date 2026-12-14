import { describe, expect, it } from "vitest";
import { readingTests } from "../src/content/reading";
import { listeningTests } from "../src/content/listening";
import { grammar } from "../src/content/grammar";
import type { SeedQuestion } from "../src/content/types";

const objective = [...readingTests, ...listeningTests];

describe.each(objective.map((t) => [t.slug, t] as const))("%s", (_, test) => {
  const c = test.content;
  const groups = c.module === "reading" || c.module === "listening" ? c.sections.flatMap((s) => s.groups) : [];
  const qs: SeedQuestion[] = groups.flatMap((g) => g.questions);

  it("has 40 questions numbered 1 to 40", () => {
    expect(qs.map((q) => q.n)).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
  });
  it("has valid answers for every question type", () => {
    for (const g of groups) {
      for (const q of g.questions) {
        expect(q.answer.length, `Q${q.n}`).toBeGreaterThan(0);
        if (q.type === "tfng") expect(["TRUE", "FALSE", "NOT GIVEN"]).toContain(q.answer[0]);
        if (q.type === "ynng") expect(["YES", "NO", "NOT GIVEN"]).toContain(q.answer[0]);
        if (q.type === "mcq") expect(q.answer[0].charCodeAt(0) - 65, `Q${q.n}`).toBeLessThan(q.options!.length);
        if (q.type === "matching") expect(g.choices?.map((x) => x.label), `Q${q.n}`).toContain(q.answer[0]);
        if (q.type === "gap") expect(q.prompt, `Q${q.n}`).toContain("______");
      }
    }
  });
});

describe("reading passages contain gap answers", () => {
  for (const t of readingTests) {
    if (t.content.module !== "reading") continue;
    for (const s of t.content.sections) {
      const text = s.paragraphs.map((p) => p.text).join(" ").toLowerCase();
      for (const g of s.groups)
        for (const q of g.questions)
          if (q.type === "gap")
            it(`${t.slug} Q${q.n} answer appears in the passage`, () => {
              expect(q.answer.some((a) => text.includes(a.toLowerCase()))).toBe(true);
            });
    }
  }
});

describe("grammar quizzes", () => {
  it("have answer indexes in range", () => {
    for (const g of grammar) for (const q of g.quiz) expect(q.answer).toBeLessThan(q.options.length);
  });
});
