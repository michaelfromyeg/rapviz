export interface Score {
  truePairs: number;
  falsePairs: number;
  missedPairs: number;
  precision: number;
  recall: number;
  f1: number;
}

export interface ColoredWord {
  /** The line the word is on, for the distance between two words. */
  line: number;
  /** Gold groups: a word whose syllables have several colors is in each. */
  colors: number[];
  /** The analyzer's keys for the word's syllables, null ones left out. */
  rhymes: string[];
}

/**
 * Agreement over every pair of words labeled syllable by syllable, as in
 * breakdown videos: two words are a gold rhyme if they share any color, and
 * a found rhyme if the analyzer gave a syllable of each the same key. Scoring pairs (not
 * words) rewards putting words in the right group, not just highlighting
 * them. Only pairs at most `window` lines apart count, because colors are
 * reused across a long song and the analyzer only looks that far.
 */
export const scoreColorPairs = (
  words: ColoredWord[],
  window: number,
): Score => {
  let truePairs = 0;
  let falsePairs = 0;
  let missedPairs = 0;
  for (let i = 0; i < words.length; i++) {
    for (let j = i + 1; j < words.length; j++) {
      const a = words[i];
      const b = words[j];
      if (Math.abs(a.line - b.line) > window) continue;
      const gold = a.colors.some((c) => b.colors.includes(c));
      const found = a.rhymes.some((key) => b.rhymes.includes(key));
      if (gold && found) truePairs++;
      else if (found) falsePairs++;
      else if (gold) missedPairs++;
    }
  }

  const precision = truePairs / (truePairs + falsePairs || 1);
  const recall = truePairs / (truePairs + missedPairs || 1);
  const f1 = (2 * precision * recall) / (precision + recall || 1);
  return { truePairs, falsePairs, missedPairs, precision, recall, f1 };
};
