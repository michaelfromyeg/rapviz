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
 * Pairwise agreement: every pair of words in the verse is a rhyme in the
 * gold annotation if both have the same group, and a detected rhyme if both
 * got the same key. Scoring pairs (not words) rewards putting words in the
 * right group, not just highlighting them.
 */
export const scorePairs = (
  gold: (string | null)[][],
  detected: RhymedLine[],
): Score => {
  const goldFlat = gold.flat();
  const keys = detected.flat().map((word) => word.rhyme);
  if (goldFlat.length !== keys.length) {
    throw new Error(`Word counts differ: ${goldFlat.length} vs ${keys.length}`);
  }

  let truePairs = 0;
  let falsePairs = 0;
  let missedPairs = 0;
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const isGold = goldFlat[i] !== null && goldFlat[i] === goldFlat[j];
      const isDetected = keys[i] !== null && keys[i] === keys[j];
      if (isGold && isDetected) truePairs++;
      else if (isDetected) falsePairs++;
      else if (isGold) missedPairs++;
    }
  }

  const precision = truePairs / (truePairs + falsePairs || 1);
  const recall = truePairs / (truePairs + missedPairs || 1);
  const f1 = (2 * precision * recall) / (precision + recall || 1);
  return { truePairs, falsePairs, missedPairs, precision, recall, f1 };
};
