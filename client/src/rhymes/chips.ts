import type { RhymedWord } from "./analyze";

/** A run of a word's text drawn in one highlight (or none). */
export interface Chip {
  text: string;
  rhyme: string | null;
}

/**
 * A word as highlights: its syllables, with neighbors that share a rhyme (or
 * share having none) merged, so "money" with no rhyme is one plain chip.
 */
export const wordChips = (word: RhymedWord): Chip[] => {
  const chips: Chip[] = [];
  for (const { text, rhyme } of word.syllables) {
    const last = chips[chips.length - 1];
    if (last && last.rhyme === rhyme) last.text += text;
    else chips.push({ text, rhyme });
  }
  return chips;
};

/**
 * Whether a word's last highlight runs on into the next word's first, as in
 * a phrase rhyme, so the two draw as one band across the space.
 */
export const joinsNextWord = (word: RhymedWord, next?: RhymedWord) => {
  const end = word.syllables[word.syllables.length - 1]?.rhyme ?? null;
  return !!end && end === (next?.syllables[0]?.rhyme ?? null);
};
