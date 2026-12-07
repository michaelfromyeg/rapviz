import { dictionary } from "cmu-pronouncing-dictionary";
import { expect, test } from "vitest";

import { analyzeRhymes } from "./analyze";
import { createPronouncer } from "./pronounce";

const pronounce = createPronouncer(dictionary);

const rhymeOf = (lyrics: string, line: number, word: number) =>
  analyzeRhymes(lyrics, pronounce)[line][word].rhyme;

test("perfect rhymes at the ends of lines share a rhyme", () => {
  const lyrics = "look at that cat\nnice hat";

  expect(rhymeOf(lyrics, 0, 3)).toBe("AE:stop");
  expect(rhymeOf(lyrics, 1, 1)).toBe("AE:stop");
});

test("slant rhymes with similar final consonants share a rhyme", () => {
  const lyrics = "it's about time\nmake up your mind";

  expect(rhymeOf(lyrics, 0, 2)).toBe("AY:nasal");
  expect(rhymeOf(lyrics, 1, 3)).toBe("AY:nasal");
});

test("the same vowel with unlike final consonants is not a rhyme", () => {
  const lyrics = "it's about time\ngive me five";

  expect(rhymeOf(lyrics, 0, 2)).toBeNull();
});

test("two-syllable words rhyme on every syllable from the stress", () => {
  const lyrics = "counting money\ncalling honey";

  expect(rhymeOf(lyrics, 0, 1)).toBe("AH.IY:open");
  expect(rhymeOf(lyrics, 1, 1)).toBe("AH.IY:open");
});

test("a multisyllabic rhyme spanning several words colors the whole phrase", () => {
  // "pack" and "smash" don't rhyme alone; "pack the bread" / "smash the head" does.
  const lyrics = "pack the bread\nsmash the head";

  const analysis = analyzeRhymes(lyrics, pronounce);

  expect(analysis.flat().map((word) => word.rhyme)).toEqual([
    "multi:AE.AH.EH",
    "multi:AE.AH.EH",
    "multi:AE.AH.EH",
    "multi:AE.AH.EH",
    "multi:AE.AH.EH",
    "multi:AE.AH.EH",
  ]);
});

test("rhymes within a single line count", () => {
  const lyrics = "the cat in the hat";

  expect(rhymeOf(lyrics, 0, 1)).toBe("AE:stop");
});

test("words more than four lines apart don't rhyme", () => {
  const lyrics = "nice cat\none\ntwo\nthree\nfour\nnice hat";

  expect(rhymeOf(lyrics, 0, 1)).toBeNull();
});

test("repeating the same word is not a rhyme", () => {
  const lyrics = "down down down";

  expect(rhymeOf(lyrics, 0, 0)).toBeNull();
});

test("function words never rhyme on their own", () => {
  const lyrics = "me and you\nthe sky is blue";

  expect(rhymeOf(lyrics, 0, 0)).toBeNull();
});

test("keeps the original text, punctuation included", () => {
  const lyrics = "Yo, it's the cat!";

  expect(analyzeRhymes(lyrics, pronounce)[0].map((word) => word.text)).toEqual([
    "Yo,",
    "it's",
    "the",
    "cat!",
  ]);
});

test("unknown words are kept without a rhyme", () => {
  const lyrics = "skrrt skrrt";

  expect(analyzeRhymes(lyrics, pronounce)).toEqual([
    [
      { text: "skrrt", rhyme: null },
      { text: "skrrt", rhyme: null },
    ],
  ]);
});

test("blank lines are kept as empty lines", () => {
  const lyrics = "verse one\n\nverse two";

  expect(analyzeRhymes(lyrics, pronounce)[1]).toEqual([]);
});
