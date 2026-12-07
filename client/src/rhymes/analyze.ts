import type { Pronouncer } from "./pronounce";
import { splitSyllables } from "./syllables";

export interface Syllable {
  /** This syllable's slice of the word's text, punctuation included. */
  text: string;
  /**
   * Syllables with the same key rhyme with each other; null if this one has
   * no partner nearby. Keys are vowel sounds ("AE" in "nasty" and "that"),
   * so the same sound gets the same key across the song.
   */
  rhyme: string | null;
}

export interface RhymedWord {
  text: string;
  /**
   * The word split into syllables, each rhyming on its own as breakdown
   * videos color them: "nasty" can rhyme with "that" on "nas" and with
   * "party" on "ty". A word whose spelling can't be split to match how it's
   * said is one syllable carrying the word's rhyme.
   */
  syllables: Syllable[];
  /**
   * The word's rhyme when it's shown whole: the key of its last stressed
   * rhyming syllable ("money" rhymes on "AH"), else of any, else null.
   */
  rhyme: string | null;
}

export type RhymedLine = RhymedWord[];

/** How many lines apart two words can be and still count as rhyming. */
const LINE_WINDOW = 4;

/**
 * Short function words. Mid-line they only echo a rhyme on their own line
 * ("hit it on the first try": "it" joins "hit"), as breakdown videos color
 * them; at the end of a line rappers stress them like any word ("see me" /
 * "free"). Particles like "up" and "out" aren't here: "pull up" stresses them.
 */
const FUNCTION_WORDS = new Set(
  (
    "a an the and or but if of to in on at by for from with as is am are was " +
    "were be been it its i me my we us our you your he him his she her they " +
    "them their this that these those so no not do does did than then " +
    "just like oh uh um yeah ya em 'em til till cause cuz " +
    "i'm i'd i'll i've you're you'll we're we'll they're it's that's he's " +
    "she's what's " +
    // Auxiliaries rappers swallow: "I'm gonna", "we gon'".
    "gon gonna wanna gotta finna tryna imma ima"
  ).split(" "),
);

/**
 * Pronouns rappers tuck onto the word before at the end of a line ("resent
 * me", "forget it"): that word still counts as the end of the line.
 */
const TRAILING_WORDS = new Set(
  "it me you ya him her us them em 'em to".split(" "),
);

/**
 * Vowels unstressed syllables keep, and can rhyme on ("-y" in "nasty"). The
 * rest reduce to a schwa ("@") in speech and never rhyme.
 */
const FULL_UNSTRESSED_VOWELS = new Set(["IY", "OW", "AY", "EY", "AW", "OY"]);

/**
 * Function words almost always said in their weak form ("I" as "ah", "the"
 * as "thuh"), so they don't rhyme mid-line at all.
 */
const WEAK_FORMS = new Set(
  (
    "a an the i of was were to than til till cause cuz " +
    "gon gonna wanna gotta finna tryna imma ima"
  ).split(" "),
);

interface Word {
  text: string;
  normalized: string;
  /** Canonical vowel per syllable; stressed ones never reduce. */
  vowels: string[];
  stresses: boolean[];
  /** A function word mid-line: it only rhymes with content words on its line. */
  minor: boolean;
}

const normalize = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z']/g, "")
    .replace(/^'+|'+$/g, "");

const isVowel = (phone: string) => /\d$/.test(phone);

/**
 * Whether the vowel at `index` is r-colored: "car" and "cot" don't rhyme.
 * An R between two vowels ("very") starts the next syllable instead.
 */
const closedByR = (phones: string[], index: number) => {
  const next = phones[index + 1];
  if (next !== "R") return false;
  const after = phones[index + 2];
  return after === undefined || !isVowel(after);
};

const parseLine = (raw: string, pronounce: Pronouncer): Word[] => {
  const texts = raw.split(/\s+/).filter(Boolean);
  return texts.map((text, index) => {
    const normalized = normalize(text);
    // Rappers stress the end of a line, function words included: "see me",
    // "wanna be me". A pronoun at the very end lends its stress to the word
    // before it.
    const isLineEnd =
      index === texts.length - 1 ||
      (index === texts.length - 2 &&
        TRAILING_WORDS.has(normalize(texts[texts.length - 1])));
    const minor = FUNCTION_WORDS.has(normalized) && !isLineEnd;
    const canStress = !WEAK_FORMS.has(normalized) || isLineEnd;
    const vowels: string[] = [];
    const stresses: boolean[] = [];

    const phones = pronounce(text) ?? [];
    phones.forEach((phone, i) => {
      const stress = phone.match(/(\d)$/)?.[1];
      if (stress === undefined) return;
      const vowel = phone.slice(0, -1);
      const base = closedByR(phones, i) ? `${vowel}R` : vowel;
      const stressed = stress !== "0" && canStress;
      const weak = FULL_UNSTRESSED_VOWELS.has(vowel) ? base : "@";
      vowels.push(stressed ? base : weak);
      stresses.push(stressed);
    });

    return { text, normalized, vowels, stresses, minor };
  });
};

/** The syllables a word can rhyme on: stressed ones and full vowels. */
const rhymingSyllables = (word: Word): { syllable: number; key: string }[] =>
  word.vowels.flatMap((vowel, syllable) =>
    vowel !== "@" && (word.stresses[syllable] || !word.minor)
      ? [{ syllable, key: vowel }]
      : [],
  );

/**
 * Marks the syllables in some lyrics that rhyme with a syllable of a nearby
 * word: the same vowel sound, within a few lines.
 */
export const analyzeRhymes = (
  lyrics: string,
  pronounce: Pronouncer,
): RhymedLine[] => {
  const lines = lyrics.split("\n").map((raw) => parseLine(raw, pronounce));
  const keys = lines.map((line) =>
    line.map((word) => word.vowels.map((): string | null => null)),
  );
  const candidates = lines.map((line) => line.map(rhymingSyllables));

  for (let la = 0; la < lines.length; la++) {
    const lastLine = Math.min(lines.length - 1, la + LINE_WINDOW);
    for (let lb = la; lb <= lastLine; lb++) {
      lines[la].forEach((wordA, wa) => {
        lines[lb].forEach((wordB, wb) => {
          if (la === lb && wb <= wa) return;
          if (wordA.minor && wordB.minor) return;
          if ((wordA.minor || wordB.minor) && la !== lb) return;
          // Saying the same word again ("down, down") isn't a rhyme.
          if (wordA.normalized === wordB.normalized) return;
          for (const a of candidates[la][wa]) {
            for (const b of candidates[lb][wb]) {
              if (a.key !== b.key) continue;
              keys[la][wa][a.syllable] = a.key;
              keys[lb][wb][b.syllable] = b.key;
            }
          }
        });
      });
    }
  }

  return lines.map((line, li) =>
    line.map((word, wi) => {
      const syllableKeys = keys[li][wi];
      const rhyming = syllableKeys
        .map((key, i) => ({ key, stressed: word.stresses[i] }))
        .filter((syllable) => syllable.key !== null);
      const stressed = rhyming.filter((syllable) => syllable.stressed);
      const rhyme = (stressed.at(-1) ?? rhyming.at(-1))?.key ?? null;
      const pieces = splitSyllables(word.text, syllableKeys.length);
      const syllables = pieces
        ? pieces.map((text, i) => ({ text, rhyme: syllableKeys[i] }))
        : [{ text: word.text, rhyme }];
      return { text: word.text, syllables, rhyme };
    }),
  );
};
