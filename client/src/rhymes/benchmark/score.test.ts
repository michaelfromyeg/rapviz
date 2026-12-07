import { expect, test } from "vitest";

import { parseVerse, scorePairs } from "./score";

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
