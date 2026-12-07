import { expect, test } from "vitest";

import { scoreColorPairs } from "./score";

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
