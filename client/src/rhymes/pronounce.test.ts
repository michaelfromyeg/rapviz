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

test("returns null for words the dictionary doesn't know", () => {
  expect(pronounce("skrrt")).toBeNull();
});

test("returns null for bare punctuation", () => {
  expect(pronounce("--")).toBeNull();
});
