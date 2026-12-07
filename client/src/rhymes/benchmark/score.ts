import type { RhymedLine } from "../analyze";

export interface Score {
  truePairs: number;
  falsePairs: number;
  missedPairs: number;
  precision: number;
  recall: number;
  f1: number;
}

/** The plain lyrics and per-word gold groups of an annotated verse. */
export const parseVerse = (annotated: string) => {
  const lines = annotated.split("\n").map((line) =>
    line
      .split(/\s+/)
      .filter(Boolean)
      .map((token) => {
        // "zone/N," is "zone," in group N: punctuation may follow the tag.
        const tagged = token.match(/^(.*)\/([A-Z])(\W*)$/);
        return tagged
          ? { text: tagged[1] + tagged[3], group: tagged[2] }
          : { text: token, group: null };
      }),
  );
  return {
    lyrics: lines.map((line) => line.map((w) => w.text).join(" ")).join("\n"),
    groups: lines.map((line) => line.map((w) => w.group)),
  };
};

/**
 * Agreement over every pair of words: a pair counts as found if the analyzer
 * gave both words the same key, and as a real rhyme if the gold labels say so.
 * Scoring pairs (not words) rewards putting words in the right group, not
 * just highlighting them.
 */
const scoreRelation = (
  count: number,
  isGold: (i: number, j: number) => boolean,
  isDetected: (i: number, j: number) => boolean,
): Score => {
  let truePairs = 0;
  let falsePairs = 0;
  let missedPairs = 0;
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const gold = isGold(i, j);
      const detected = isDetected(i, j);
      if (gold && detected) truePairs++;
      else if (detected) falsePairs++;
      else if (gold) missedPairs++;
    }
  }

  const precision = truePairs / (truePairs + falsePairs || 1);
  const recall = truePairs / (truePairs + missedPairs || 1);
  const f1 = (2 * precision * recall) / (precision + recall || 1);
  return { truePairs, falsePairs, missedPairs, precision, recall, f1 };
};

const sameKey = (a: string | null, b: string | null) => a !== null && a === b;

/** Scores a verse whose words each belong to at most one gold group. */
export const scorePairs = (
  gold: (string | null)[][],
  detected: RhymedLine[],
): Score => {
  const goldFlat = gold.flat();
  const keys = detected.flat().map((word) => word.rhyme);
  if (goldFlat.length !== keys.length) {
    throw new Error(`Word counts differ: ${goldFlat.length} vs ${keys.length}`);
  }
  return scoreRelation(
    keys.length,
    (i, j) => sameKey(goldFlat[i], goldFlat[j]),
    (i, j) => sameKey(keys[i], keys[j]),
  );
};

export interface ColoredWord {
  /** The line the word is on, for the distance between two words. */
  line: number;
  /** Gold groups: a word whose syllables have several colors is in each. */
  colors: number[];
  /** The analyzer's key for the word. */
  rhyme: string | null;
}

/**
 * Scores words labeled syllable by syllable, as in breakdown videos: two
 * words are a gold rhyme if they share any color. Only pairs at most
 * `window` lines apart count, because colors are reused across a long song
 * and the analyzer only looks that far.
 */
export const scoreColorPairs = (
  words: ColoredWord[],
  window: number,
): Score => {
  const near = (i: number, j: number) =>
    Math.abs(words[i].line - words[j].line) <= window;
  return scoreRelation(
    words.length,
    (i, j) =>
      near(i, j) && words[i].colors.some((c) => words[j].colors.includes(c)),
    (i, j) => near(i, j) && sameKey(words[i].rhyme, words[j].rhyme),
  );
};
