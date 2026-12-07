import type { RhymedWord } from "./analyze";

/** A one-syllable rhymed word, for tests that don't care about syllables. */
export const word = (
  text: string,
  rhyme: string | null = null,
): RhymedWord => ({
  text,
  rhyme,
  syllables: [{ text, rhyme }],
});
