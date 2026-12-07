import { expect, test } from "vitest";

import { parseVerse, scoreColorPairs, scorePairs } from "./score";

test("a tag can be followed by punctuation", () => {
  expect(parseVerse("zone/N, throne/N").groups).toEqual([["N", "N"]]);
});

test("the plain lyrics keep punctuation and drop tags", () => {
  expect(parseVerse("Cold/N in the zone/N,").lyrics).toBe("Cold in the zone,");
});

test("pairs found in the same group count as true, others as false or missed", () => {
  const score = scorePairs(
    [["A", "A", null]],
    [
      [
        { text: "a", rhyme: "x" },
        { text: "b", rhyme: null },
        { text: "c", rhyme: "x" },
      ],
    ],
  );

  expect([score.truePairs, score.falsePairs, score.missedPairs]).toEqual([
    0, 1, 1,
  ]);
});

test("words that share one of their syllable colors are a gold rhyme", () => {
  const score = scoreColorPairs(
    [
      { line: 0, colors: [1, 2], rhyme: "AE.IY" },
      { line: 0, colors: [1], rhyme: "AE" },
      { line: 1, colors: [2], rhyme: null },
    ],
    4,
  );

  expect([score.truePairs, score.falsePairs, score.missedPairs]).toEqual([
    0, 0, 2,
  ]);
});

test("words that share a color and a key are a found rhyme", () => {
  const score = scoreColorPairs(
    [
      { line: 0, colors: [1, 2], rhyme: "AE.IY" },
      { line: 2, colors: [1, 2], rhyme: "AE.IY" },
    ],
    4,
  );

  expect(score.truePairs).toBe(1);
});

test("pairs further apart than the window are not scored", () => {
  const score = scoreColorPairs(
    [
      { line: 0, colors: [1], rhyme: "AY" },
      { line: 5, colors: [1], rhyme: null },
      { line: 9, colors: [], rhyme: "AY" },
    ],
    4,
  );

  expect([score.truePairs, score.falsePairs, score.missedPairs]).toEqual([
    0, 0, 0,
  ]);
});
