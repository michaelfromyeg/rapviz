import { expect, test } from "vitest";

import { splitSyllables } from "./syllables";

test("a word splits between its vowel groups", () => {
  expect(splitSyllables("money", 2)).toEqual(["mo", "ney"]);
});

test("a consonant pair splits down the middle", () => {
  expect(splitSyllables("nasty", 2)).toEqual(["nas", "ty"]);
});

test("ck and ng stay with the syllable before", () => {
  expect(splitSyllables("rocket", 2)).toEqual(["rock", "et"]);
});

test("th, sh and ch start the next syllable", () => {
  expect(splitSyllables("rushing", 2)).toEqual(["ru", "shing"]);
});

test("a silent e doesn't make a syllable", () => {
  expect(splitSyllables("pavement", 2)).toEqual(["pave", "ment"]);
});

test("a silent e at the end stays on the last syllable", () => {
  expect(splitSyllables("escaped", 2)).toEqual(["es", "caped"]);
});

test("a final e after a consonant and l is said", () => {
  expect(splitSyllables("bubble", 2)).toEqual(["bub", "ble"]);
});

test("punctuation stays on the syllable it touches", () => {
  expect(splitSyllables('"Majesty!"', 3)).toEqual(['"Ma', "jes", 'ty!"']);
});

test("a hyphen is a syllable break", () => {
  expect(splitSyllables("double-breasted", 4)).toEqual([
    "doub",
    "le-",
    "breas",
    "ted",
  ]);
});

test("a spelling that doesn't match the syllable count isn't split", () => {
  expect(splitSyllables("being", 2)).toBeNull();
});

test("a one-syllable word is itself", () => {
  expect(splitSyllables("cat", 1)).toEqual(["cat"]);
});
