// Marking and band conversion. Pure functions, shared by the server and the tests.

/**
 * Raw score (out of 40) to band, following the conversion tables IELTS publishes as a
 * guide. Exact cut-offs vary slightly from test to test, so results are estimates.
 */
const LISTENING: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];
const ACADEMIC_READING: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];

export function rawToBand(module: "reading" | "listening", correct: number, total: number): number {
  if (total <= 0) return 0;
  // Tests with fewer than 40 questions are scaled to 40 first.
  const raw = Math.round((correct / total) * 40);
  const table = module === "listening" ? LISTENING : ACADEMIC_READING;
  for (const [min, band] of table) if (raw >= min) return band;
  return 0;
}

/** Normalises a typed answer: case, spaces, surrounding punctuation and currency signs. */
export function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/[£$€]/g, "")
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .replace(/^[\s"'.,;:!?()-]+|[\s"'.,;:!?()]+$/g, "")
    .trim();
}

export function isCorrect(given: string | undefined, accepted: string[]): boolean {
  if (!given) return false;
  const g = normalise(given);
  return g.length > 0 && accepted.some((a) => normalise(a) === g);
}

/** Rounds to the nearest half band, the way IELTS reports overall and criterion averages. */
export function roundHalf(n: number): number {
  // IELTS rounds .25 up to .5 and .75 up to the next whole band.
  const whole = Math.floor(n);
  const frac = n - whole;
  if (frac < 0.25) return whole;
  if (frac < 0.75) return whole + 0.5;
  return whole + 1;
}

export function average(values: number[]): number {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}

export function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/** Overall band from the four module bands. */
export function overallBand(bands: number[]): number | null {
  return bands.length === 4 ? roundHalf(average(bands)) : null;
}
