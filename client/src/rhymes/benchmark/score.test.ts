import { expect, test } from "vitest";

import { scoreColorPairs } from "./score";

test("words that share one of their syllable colors are a gold rhyme", () => {
  const score = scoreColorPairs(
    [
      { line: 0, colors: [1, 2], rhymes: ["AE", "IY"] },
      { line: 0, colors: [1], rhymes: ["EH"] },
      { line: 1, colors: [2], rhymes: [] },
    ],
    4,
  );

  expect([score.truePairs, score.falsePairs, score.missedPairs]).toEqual([
    0, 0, 2,
  ]);
});

test("words that share a color and one syllable's key are a found rhyme", () => {
  const score = scoreColorPairs(
    [
      { line: 0, colors: [1, 2], rhymes: ["AE", "IY"] },
      { line: 2, colors: [1], rhymes: ["AE"] },
    ],
    4,
  );

  expect(score.truePairs).toBe(1);
});

test("pairs further apart than the window are not scored", () => {
  const score = scoreColorPairs(
    [
      { line: 0, colors: [1], rhymes: ["AY"] },
      { line: 5, colors: [1], rhymes: [] },
      { line: 9, colors: [], rhymes: ["AY"] },
    ],
    4,
  );

  expect([score.truePairs, score.falsePairs, score.missedPairs]).toEqual([
    0, 0, 0,
  ]);
});
