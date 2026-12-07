import { dictionary } from "cmu-pronouncing-dictionary";
import { expect, test } from "vitest";

import { createPronouncer } from "./pronounce";

const pronounce = createPronouncer(dictionary);

test("looks up a plain word", () => {
  expect(pronounce("money")).toEqual(["M", "AH1", "N", "IY0"]);
});

test("ignores case and surrounding punctuation", () => {
  expect(pronounce('"Money,"')).toEqual(["M", "AH1", "N", "IY0"]);
});

test("restores a dropped g", () => {
  expect(pronounce("goin'")).toEqual(["G", "OW1", "IH0", "NG"]);
});

test("strips a leading apostrophe from clipped words", () => {
  expect(pronounce("'round")).toEqual(["R", "AW1", "N", "D"]);
});

test("treats curly apostrophes like straight ones", () => {
  expect(pronounce("goin’")).toEqual(["G", "OW1", "IH0", "NG"]);
});

test("pronounces an unlisted plural from its singular", () => {
  expect(pronounce("opps")).toEqual(["AA1", "P", "Z"]);
});

test("restores a dropped g written without an apostrophe", () => {
  expect(pronounce("rollin")).toEqual(["R", "OW1", "L", "IH0", "NG"]);
});

test("doesn't add a g to short words that end in -in", () => {
  expect(pronounce("pin")).toEqual(["P", "IH1", "N"]);
});

test("knows common rap slang", () => {
  expect(pronounce("homie")).toEqual(["HH", "OW1", "M", "IY0"]);
});

test("pronounces a plural of slang from its singular", () => {
  expect(pronounce("homies")).toEqual(["HH", "OW1", "M", "IY0", "Z"]);
});

test("reads a trailing -a as -er", () => {
  expect(pronounce("hitta")).toEqual(["HH", "IH1", "T", "ER0"]);
});

test("pronounces an unknown compound from its pieces", () => {
  expect(pronounce("lowkey")).toEqual(["L", "OW1", "K", "IY1"]);
});

test("returns null for words the dictionary doesn't know", () => {
  expect(pronounce("skrrt")).toBeNull();
});

test("returns null for bare punctuation", () => {
  expect(pronounce("--")).toBeNull();
});

test("a hyphenated word is pronounced part by part", () => {
  const pronounce = createPronouncer({
    double: "D AH1 B AH0 L",
    breasted: "B R EH1 S T IH0 D",
  });

  expect(pronounce("double-breasted")).toEqual([
    "D",
    "AH1",
    "B",
    "AH0",
    "L",
    "B",
    "R",
    "EH1",
    "S",
    "T",
    "IH0",
    "D",
  ]);
});
