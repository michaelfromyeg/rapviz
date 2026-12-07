import { expect, test } from "vitest";

import type { RhymedLine } from "./analyze";
import { endRhymeScheme } from "./scheme";
import { word } from "./testing";

// A line whose last word has the given rhyme key (null: no rhyme).
const endsWith = (rhyme: string | null): RhymedLine => [
  word("so"),
  word("word", rhyme),
];

test("couplets get one letter per pair", () => {
  expect(
    endRhymeScheme([
      endsWith("UW"),
      endsWith("UW"),
      endsWith("IY"),
      endsWith("IY"),
    ]),
  ).toEqual(["A", "A", "B", "B"]);
});

test("alternating endings give ABAB", () => {
  expect(
    endRhymeScheme([
      endsWith("UW"),
      endsWith("IY"),
      endsWith("UW"),
      endsWith("IY"),
    ]),
  ).toEqual(["A", "B", "A", "B"]);
});

test("an ending that rhymes with no other line ending is X", () => {
  expect(
    endRhymeScheme([
      endsWith("ER"),
      endsWith("ER"),
      endsWith(null),
      endsWith("ER"),
    ]),
  ).toEqual(["A", "A", "X", "A"]);
});

test("an ending that only rhymes inside a line is still X", () => {
  // The last word rhymes with something mid-line, but no other line ends on it.
  expect(endRhymeScheme([endsWith("AE"), endsWith("OW")])).toEqual(["X", "X"]);
});

test("letters start over after a blank line", () => {
  expect(
    endRhymeScheme([
      endsWith("UW"),
      endsWith("UW"),
      [],
      endsWith("IY"),
      endsWith("IY"),
    ]),
  ).toEqual(["A", "A", null, "A", "A"]);
});
