import { dictionary } from "cmu-pronouncing-dictionary";
import { expect, test } from "vitest";

import { analyzeRhymes } from "./analyze";
import { createPronouncer } from "./pronounce";

const pronounce = createPronouncer(dictionary);

const rhymeOf = (lyrics: string, line: number, word: number) =>
  analyzeRhymes(lyrics, pronounce)[line][word].rhyme;

/** Each syllable of a word as "text:key", "-" for no rhyme. */
const syllablesOf = (lyrics: string, line: number, word: number) =>
  analyzeRhymes(lyrics, pronounce)[line][word].syllables.map(
    (syllable) => `${syllable.text}:${syllable.rhyme ?? "-"}`,
  );

test("perfect rhymes at the ends of lines share a rhyme", () => {
  const lyrics = "look at that cat\nnice hat";

  expect(rhymeOf(lyrics, 0, 3)).toBe("AE");
  expect(rhymeOf(lyrics, 1, 1)).toBe("AE");
});

test("words with the same vowel rhyme whatever consonants end them", () => {
  const lyrics = "it's about time\ngive me five";

  expect(rhymeOf(lyrics, 1, 2)).toBe("AY");
});

test("words with different vowels don't rhyme", () => {
  const lyrics = "sit down\nbeat down";

  expect(rhymeOf(lyrics, 0, 0)).toBeNull();
});

test("the vowels of caught and cot stay apart, as breakdown videos hear them", () => {
  const lyrics = "we talk\nsee the block";

  expect(rhymeOf(lyrics, 1, 2)).toBeNull();
});

test("each syllable of a word rhymes on its own vowel", () => {
  const lyrics = "counting money\ncalling honey";

  expect(syllablesOf(lyrics, 1, 1)).toEqual(["ho:AH", "ney:IY"]);
});

test("a word shown whole takes the rhyme of its stressed syllable", () => {
  const lyrics = "counting money\ncalling honey";

  expect(rhymeOf(lyrics, 1, 1)).toBe("AH");
});

test("one word can rhyme with two others, a syllable each", () => {
  const lyrics = "that was nasty\nthrow a party";

  expect(syllablesOf(lyrics, 0, 2)).toEqual(["nas:AE", "ty:IY"]);
});

test("an r-colored vowel doesn't rhyme with the plain one", () => {
  const lyrics = "fast car\nwe got";

  expect(rhymeOf(lyrics, 1, 1)).toBeNull();
});

test("an unstressed ending after the rhyme doesn't change it", () => {
  const lyrics = "place your bet\nyou better";

  expect(rhymeOf(lyrics, 1, 1)).toBe("EH");
});

test("a pronoun that adds no new vowel doesn't join the rhyme", () => {
  const lyrics = "make it\ntake";

  expect(rhymeOf(lyrics, 0, 1)).toBeNull();
});

test("a pronoun at the end of a line rhymes like the syllable it echoes", () => {
  const lyrics = "pull up in the Bentley\nall the haters resent me";

  expect([syllablesOf(lyrics, 1, 3), syllablesOf(lyrics, 1, 4)]).toEqual([
    ["re:-", "sent:EH"],
    ["me:IY"],
  ]);
});

test("a rhyme can start at a secondary stress", () => {
  // The dictionary stresses the end of "petty" too; it still rhymes like "ready".
  const lyrics = "I been ready\nthey be petty";

  expect(syllablesOf(lyrics, 1, 2)).toEqual(["pet:EH", "ty:IY"]);
});

test("words in a multisyllabic phrase each keep the color of their sound", () => {
  const lyrics = "pack the bread\nsmash the head";

  expect(
    analyzeRhymes(lyrics, pronounce)
      .flat()
      .map((word) => word.rhyme),
  ).toEqual(["AE", null, "EH", "AE", null, "EH"]);
});

test("rhymes within a single line count", () => {
  const lyrics = "the cat in the hat";

  expect(rhymeOf(lyrics, 0, 1)).toBe("AE");
});

test("a function word at the end of a line rhymes", () => {
  const lyrics = "they wanna see me\nI'm finally free";

  expect(rhymeOf(lyrics, 0, 3)).toBe("IY");
});

test("words more than four lines apart don't rhyme", () => {
  const lyrics = "nice cat\none\ntwo\nthree\nfour\nnice hat";

  expect(rhymeOf(lyrics, 0, 1)).toBeNull();
});

test("repeating the same word is not a rhyme", () => {
  const lyrics = "down down down";

  expect(rhymeOf(lyrics, 0, 0)).toBeNull();
});

test("function words never rhyme with each other mid-line", () => {
  const lyrics = "if it was over";

  expect(rhymeOf(lyrics, 0, 0)).toBeNull();
});

test("a function word echoes a rhyme on its own line", () => {
  const lyrics = "I hit this ball";

  expect(rhymeOf(lyrics, 0, 2)).toBe("IH");
});

test("a function word doesn't rhyme with a word on another line", () => {
  const lyrics = "we hit the wall\nand this was all";

  expect(rhymeOf(lyrics, 1, 1)).toBeNull();
});

test("words said in their weak form don't rhyme mid-line", () => {
  const lyrics = "I ride and I glide";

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
      {
        text: "skrrt",
        rhyme: null,
        syllables: [{ text: "skrrt", rhyme: null }],
      },
      {
        text: "skrrt",
        rhyme: null,
        syllables: [{ text: "skrrt", rhyme: null }],
      },
    ],
  ]);
});

test("blank lines are kept as empty lines", () => {
  const lyrics = "verse one\n\nverse two";

  expect(analyzeRhymes(lyrics, pronounce)[1]).toEqual([]);
});
