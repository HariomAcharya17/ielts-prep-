import { describe, expect, it } from "vitest";
import { isCorrect, normalise, rawToBand, roundHalf } from "../src/lib/scoring";

describe("rawToBand", () => {
  it("follows the published Listening guide", () => {
    expect(rawToBand("listening", 40, 40)).toBe(9);
    expect(rawToBand("listening", 30, 40)).toBe(7);
    expect(rawToBand("listening", 23, 40)).toBe(6);
    expect(rawToBand("listening", 16, 40)).toBe(5);
  });
  it("follows the published Academic Reading guide", () => {
    expect(rawToBand("reading", 33, 40)).toBe(7.5);
    expect(rawToBand("reading", 30, 40)).toBe(7);
    expect(rawToBand("reading", 27, 40)).toBe(6.5);
    expect(rawToBand("reading", 15, 40)).toBe(5);
  });
  it("scales shorter tests to 40", () => {
    expect(rawToBand("reading", 15, 20)).toBe(rawToBand("reading", 30, 40));
  });
});

describe("answer matching", () => {
  it("ignores case, spaces, punctuation and currency", () => {
    expect(isCorrect("  Eastfield. ", ["Eastfield"])).toBe(true);
    expect(isCorrect("£32", ["32"])).toBe(true);
    expect(isCorrect("not given", ["NOT GIVEN"])).toBe(true);
  });
  it("rejects blanks and wrong answers", () => {
    expect(isCorrect("", ["x"])).toBe(false);
    expect(isCorrect(undefined, ["x"])).toBe(false);
    expect(isCorrect("Westbury", ["Eastfield"])).toBe(false);
  });
  it("normalises curly quotes", () => {
    expect(normalise("‘hello’")).toBe("hello");
  });
});

describe("roundHalf", () => {
  it("rounds like IELTS overall bands", () => {
    expect(roundHalf(6.125)).toBe(6);
    expect(roundHalf(6.25)).toBe(6.5);
    expect(roundHalf(6.75)).toBe(7);
  });
});
