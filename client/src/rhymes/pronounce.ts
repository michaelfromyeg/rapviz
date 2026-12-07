/** ARPAbet phones for a word, e.g. "money" -> ["M", "AH1", "N", "IY0"]. */
export type Pronouncer = (word: string) => string[] | null;

/**
 * Builds a pronouncer over a CMU-style dictionary (word -> "M AH1 N IY0").
 *
 * Lyrics are full of punctuation, dropped g's ("goin'"), clipped words
 * ("'round") and plurals the dictionary may not list, so lookups go through a
 * few fallbacks before giving up.
 */
export const createPronouncer = (
  dictionary: Record<string, string>,
): Pronouncer => {
  const lookup = (word: string): string[] | null => {
    const entry = dictionary[word];
    return entry ? entry.split(" ") : null;
  };

  return (raw) => {
    const cleaned = raw
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/^[^a-z']+|[^a-z']+$/g, "");
    const droppedG = /in'$/.test(cleaned);
    const word = cleaned.replace(/^'+|'+$/g, "");

    if (!word) {
      return null;
    }

    if (droppedG) {
      const withG = lookup(`${word}g`);
      if (withG) {
        return withG;
      }
    }

    const direct = lookup(word);
    if (direct) {
      return direct;
    }

    const plural = word.match(/^(.+?)'?s$/);
    if (plural) {
      const stem = lookup(plural[1]);
      if (stem) {
        return [...stem, "Z"];
      }
    }

    return null;
  };
};
