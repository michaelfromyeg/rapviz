const VOWELS = "aeiouy";

const isVowelAt = (word: string, i: number) => {
  const c = word[i];
  if (!VOWELS.includes(c)) return false;
  // "y" starts "yeah" as a consonant, and "boy" ends on one.
  if (c === "y") return i > 0 && !VOWELS.includes(word[i - 1]);
  return true;
};

/** [start, end) of each run of vowel letters. */
const vowelGroups = (word: string): [number, number][] => {
  const groups: [number, number][] = [];
  for (let i = 0; i < word.length; i++) {
    if (!isVowelAt(word, i)) continue;
    const last = groups[groups.length - 1];
    if (last && last[1] === i) last[1] = i + 1;
    else groups.push([i, i + 1]);
  }
  return groups;
};

/**
 * Whether a lone "e" after a single consonant is silent: "tape", "tapes",
 * "taped", "pavement", "lonely". Not in "bubble" or "tested".
 */
const isSilentE = (word: string, [start, end]: [number, number]) => {
  if (end - start !== 1 || word[start] !== "e" || start < 2) return false;
  if (!/[a-z]/.test(word[start - 1]) || isVowelAt(word, start - 1))
    return false;
  if (!isVowelAt(word, start - 2)) return false;
  const rest = word.slice(end);
  if (/^[sd]?$/.test(rest)) {
    return !(rest === "d" && /[td]/.test(word[start - 1]));
  }
  return !isVowelAt(word, end) && /^[a-z]/.test(rest);
};

/** Consonant pairs that stay together: "ru-shing", "ba-cking". */
const DIGRAPHS = /^(ch|sh|th|ph|wh|gh|ck|ng)/;

/** Where the consonants between two vowel groups split. */
const splitPoint = (word: string, from: number, to: number) => {
  const cluster = word.slice(from, to);
  const hyphen = cluster.lastIndexOf("-");
  if (hyphen >= 0) return from + hyphen + 1;
  // A silent e closes its syllable: "pave-ment".
  const silent = cluster.indexOf("e");
  if (silent >= 0) return from + silent + 1;
  if (cluster.length <= 1) return from;
  if (DIGRAPHS.test(cluster)) {
    // "ck" and "ng" close the syllable before ("rock-et"), "th" opens the next.
    return /^(ck|ng)/.test(cluster) ? from + 2 : from;
  }
  return from + 1;
};

/**
 * Splits a word's spelling into `count` syllables, punctuation and all, so
 * the pieces join back into the word: "nasty," into "nas" + "ty,". Spelling
 * only loosely follows sound, so this returns null when the vowel letters
 * don't group into that many syllables ("being").
 */
export const splitSyllables = (
  text: string,
  count: number,
): string[] | null => {
  if (count <= 1) return count === 1 ? [text] : null;
  const lower = text.toLowerCase();
  const groups = vowelGroups(lower.replace(/[^a-z-]/g, "."));
  // Drop silent e's, first to last, until the spelling has as many vowel
  // groups as the word has syllables.
  for (let i = 1; i < groups.length && groups.length > count;) {
    if (isSilentE(lower, groups[i])) groups.splice(i, 1);
    else i++;
  }
  if (groups.length !== count) return null;

  const cuts = groups
    .slice(1)
    .map((group, i) => splitPoint(lower, groups[i][1], group[0]));
  return [0, ...cuts].map((start, i) => text.slice(start, cuts[i]));
};
