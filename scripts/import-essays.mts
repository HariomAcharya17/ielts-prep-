// Imports band-scored IELTS Writing Task 2 essays into reference_essays.
//
// Source: Hugging Face dataset chillies/ielts-writing-task2-essays (CC BY 4.0),
// https://huggingface.co/datasets/chillies/ielts-writing-task2-essays
// The bands in it come from Writing9's scorer, not from official IELTS examiners, so
// the app uses them only as calibration examples for the AI marker, never as ground truth.
//
// Run with: npm run db:import-essays   (safe to run again; existing rows are skipped)
import { sql } from "drizzle-orm";
import { connect } from "../src/db/connect";
import { referenceEssays } from "../src/db/schema";

const DATASET = "chillies/ielts-writing-task2-essays";
const PAGE = 100;

interface Row {
  essay_id: string;
  topic: string;
  question: string;
  essay_text: string;
  overall_band: number | null;
  task_achievement_band: number | null;
  coherence_cohesion_band: number | null;
  lexical_resource_band: number | null;
  grammatical_range_band: number | null;
}

async function page(offset: number): Promise<{ rows: Row[]; total: number }> {
  const url = `https://datasets-server.huggingface.co/rows?dataset=${encodeURIComponent(DATASET)}&config=default&split=train&offset=${offset}&length=${PAGE}`;
  for (let attempt = 1; attempt <= 8; attempt++) {
    const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (res.ok) {
      const data = (await res.json()) as { rows: { row: Row }[]; num_rows_total: number };
      return { rows: data.rows.map((r) => r.row), total: data.num_rows_total };
    }
    await new Promise((r) => setTimeout(r, 3000 * attempt));
  }
  throw new Error(`Could not fetch rows at offset ${offset}`);
}

// A few essays contain NUL characters, which Postgres text columns reject.
const clean = (s: string) => s.replace(/\u0000/g, "").trim();

const valid = (b: number | null): b is number => typeof b === "number" && b >= 0 && b <= 9;

const { db, close } = connect();
let offset = 0;
let total = Infinity;
let kept = 0;
while (offset < total) {
  const { rows, total: t } = await page(offset);
  total = t;
  const values = rows
    .filter(
      (r) =>
        r.essay_text?.trim().split(/\s+/).length >= 150 &&
        [r.overall_band, r.task_achievement_band, r.coherence_cohesion_band, r.lexical_resource_band, r.grammatical_range_band].every(valid),
    )
    .map((r) => ({
      id: r.essay_id,
      topic: clean(r.topic),
      question: clean(r.question),
      essay: clean(r.essay_text),
      overall: r.overall_band!,
      taskResponse: r.task_achievement_band!,
      coherence: r.coherence_cohesion_band!,
      lexical: r.lexical_resource_band!,
      grammar: r.grammatical_range_band!,
    }));
  if (values.length) {
    try {
      await db.insert(referenceEssays).values(values).onConflictDoNothing();
    } catch (e) {
      const cause = (e as { cause?: Error }).cause;
      throw new Error(`Insert failed at offset ${offset}: ${cause?.message ?? String(e).slice(0, 200)}`);
    }
  }
  kept += values.length;
  offset += PAGE;
  await new Promise((r) => setTimeout(r, 400)); // stay under the API rate limit
  process.stdout.write(`\r${Math.min(offset, total)} / ${total} rows read, ${kept} kept`);
}
const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(referenceEssays);
console.log(`\nreference_essays now holds ${count} essays.`);
await close();
