import { expect, test } from "vitest";

import { joinsNextWord, wordChips } from "./chips";
import { word } from "./testing";

test("each syllable with its own rhyme is its own chip", () => {
  expect(
    wordChips({
      text: "nasty",
      rhyme: "AE",
      syllables: [
        { text: "nas", rhyme: "AE" },
        { text: "ty", rhyme: "IY" },
      ],
    }),
  ).toEqual([
    { text: "nas", rhyme: "AE" },
    { text: "ty", rhyme: "IY" },
  ]);
});

test("neighboring syllables with the same rhyme merge into one chip", () => {
  expect(
    wordChips({
      text: "resent",
      rhyme: null,
      syllables: [
        { text: "re", rhyme: null },
        { text: "sent", rhyme: null },
      ],
    }),
  ).toEqual([{ text: "resent", rhyme: null }]);
});

test("a word joins the next when its last rhyme is the next one's first", () => {
  expect(joinsNextWord(word("pack", "AE"), word("that", "AE"))).toBe(true);
});

test("words with no rhyme never join", () => {
  expect(joinsNextWord(word("the"), word("pack"))).toBe(false);
});
