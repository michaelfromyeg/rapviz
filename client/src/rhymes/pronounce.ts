/** ARPAbet phones for a word, e.g. "money" -> ["M", "AH1", "N", "IY0"]. */
export type Pronouncer = (word: string) => string[] | null;

/** Common rap spellings the dictionary doesn't list. */
const SLANG: Record<string, string> = {
  homie: "HH OW1 M IY0",
  finna: "F IH1 N AH0",
  tryna: "T R AY1 N AH0",
  shawty: "SH AO1 T IY0",
  gon: "G AA1 N",
  imma: "AY1 M AH0",
  ima: "AY1 M AH0",
  boutta: "B AW1 T AH0",
  cuz: "K AH1 Z",
  fam: "F AE1 M",
  bruh: "B R AH1",
  lil: "L IH1 L",
  ayy: "EY1",
  opp: "AA1 P",
};

/** Shortest piece a compound may be split into ("low" + "key"). */
const MIN_PIECE = 3;
const MAX_PIECES = 3;

const vowelCount = (phones: string[]) =>
  phones.filter((phone) => /\d$/.test(phone)).length;

/**
 * Builds a pronouncer over a CMU-style dictionary (word -> "M AH1 N IY0").
 *
 * Lyrics are full of punctuation, dropped g's ("goin'", "rollin"), clipped
 * words ("'round"), slang and compounds the dictionary doesn't list, so
 * lookups go through fallbacks before giving up.
 */
export const createPronouncer = (
  dictionary: Record<string, string>,
): Pronouncer => {
  const lookup = (word: string): string[] | null => {
    const entry = dictionary[word] ?? SLANG[word];
    return entry ? entry.split(" ") : null;
  };

  /**
   * Splits an unknown word into known pieces and joins their sounds, as the
   * RapViz paper does: fewest pieces first, then the longest first piece.
   */
  const partition = (word: string, piecesLeft: number): string[] | null => {
    if (piecesLeft === 0) return null;
    for (let end = word.length - MIN_PIECE; end >= MIN_PIECE; end--) {
      const head = lookup(word.slice(0, end));
      if (!head) continue;
      const rest = word.slice(end);
      const tail = lookup(rest) ?? partition(rest, piecesLeft - 1);
      if (tail) return [...head, ...tail];
    }
    return null;
  };

  const known = (word: string): string[] | null => {
    // "rollin" is "rolling", but "pin" isn't "ping": only words that are
    // still two syllables with the g put back.
    if (word.endsWith("in")) {
      const withG = lookup(`${word}g`);
      if (withG && vowelCount(withG) >= 2) return withG;
    }

    const direct = lookup(word);
    if (direct) return direct;

    const plural = word.match(/^(.+?)'?s$/);
    const stem = plural && known(plural[1]);
    if (stem) return [...stem, "Z"];

    // "hitta" is "hitter".
    if (word.endsWith("a")) {
      const er = lookup(`${word.slice(0, -1)}er`);
      if (er) return er;
    }

    return partition(word, MAX_PIECES);
  };

  const pronounce: Pronouncer = (raw) => {
    const word = raw
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/^[^a-z']+|[^a-z']+$/g, "")
      .replace(/^'+/, "")
      .replace(/in'$/, "in");
    if (!word) return null;

    // "a-spinning", "double-breasted": each part is a word of its own.
    if (word.includes("-")) {
      const parts = word.split(/-+/).map(pronounce);
      if (parts.every(Boolean)) return parts.flatMap((part) => part ?? []);
    }
    return known(word.replace(/-/g, "").replace(/'+$/, ""));
  };
  return pronounce;
};
