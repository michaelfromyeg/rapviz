import type { Pronouncer } from "./pronounce";

export interface RhymedWord {
  text: string;
  /**
   * Words with the same key rhyme with each other; null if the word has no
   * rhyme partner nearby. Keys are the shared vowel sounds (e.g. "AH.IY" for
   * "money" / "honey"), so the same sound gets the same key across the song.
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
 * Words that can trail a stressed word inside one rhyme. Rappers tuck object
 * pronouns and "to" onto the word before ("get it", "resent me", "last to");
 * other short words
 * ("in the", "on a") would make everything rhyme with everything.
 */
const TRAILING_WORDS = new Set(
  "it me you ya him her us them em 'em to".split(" "),
);

/**
 * Vowels unstressed syllables keep. The rest reduce to a schwa ("@") in
 * speech, so "better" and "said it" both end in "@".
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
  /** Its vowels said unstressed, for when it trails another word. */
  reduced: string[];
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
    const reduced: string[] = [];
    const stresses: boolean[] = [];

    for (const phone of pronounce(text) ?? []) {
      const stress = phone.match(/(\d)$/)?.[1];
      if (stress === undefined) continue;
      const base = phone.slice(0, -1);
      const stressed = stress !== "0" && canStress;
      const weak = FULL_UNSTRESSED_VOWELS.has(base) ? base : "@";
      vowels.push(stressed ? base : weak);
      reduced.push(weak);
      stresses.push(stressed);
    }

    return { text, normalized, reduced, vowels, stresses, minor };
  });
};

/** A schwa after the rhyme doesn't change it: "flow" / "flows of", "bet" / "better". */
const dropTrailingSchwas = (vowels: string[]) => {
  let end = vowels.length;
  while (end > 1 && vowels[end - 1] === "@") end--;
  return vowels.slice(0, end);
};

interface Candidate {
  key: string;
  /** Indices of the words in the line that make up this rhyme. */
  words: number[];
}

/**
 * The ways a word can rhyme: on its vowels from any stressed syllable on
 * ("nobody" as "OW.AA.IY" or "AA.IY"), alone or together with a pronoun
 * tucked on after it ("resent me" rhymes like "Bentley").
 */
const candidatesFor = (line: Word[], index: number): Candidate[] => {
  const word = line[index];
  const follower = line[index + 1];
  const trailing =
    follower && TRAILING_WORDS.has(follower.normalized)
      ? follower.reduced
      : null;

  const candidates: Candidate[] = [];
  word.stresses.forEach((stressed, start) => {
    if (!stressed) return;
    const vowels = dropTrailingSchwas(word.vowels.slice(start));
    candidates.push({ key: vowels.join("."), words: [index] });
    if (trailing) {
      const key = dropTrailingSchwas([...vowels, ...trailing]).join(".");
      // "make it" says nothing "make" doesn't; only "resent me" adds a sound.
      if (key !== vowels.join(".")) {
        candidates.push({ key, words: [index, index + 1] });
      }
    }
  });
  return candidates;
};

/**
 * Marks the words in some lyrics that rhyme with a nearby word: words that
 * share their vowel sounds from the last stress on, alone or together with
 * the unstressed words that follow them.
 */
export const analyzeRhymes = (
  lyrics: string,
  pronounce: Pronouncer,
): RhymedLine[] => {
  const lines = lyrics.split("\n").map((raw) => parseLine(raw, pronounce));
  const best: ({ key: string; strength: number } | null)[][] = lines.map(
    (line) => line.map(() => null),
  );
  const candidates = lines.map((line) =>
    line.map((_, index) => candidatesFor(line, index)),
  );

  const offer = (line: number, words: number[], key: string) => {
    const strength = key.split(".").length;
    for (const index of words) {
      const current = best[line][index];
      if (!current || strength > current.strength) {
        best[line][index] = { key, strength };
      }
    }
  };

  const phrase = (line: Word[], words: number[]) =>
    words.map((index) => line[index].normalized).join(" ");

  for (let la = 0; la < lines.length; la++) {
    const lastLine = Math.min(lines.length - 1, la + LINE_WINDOW);
    for (let lb = la; lb <= lastLine; lb++) {
      lines[la].forEach((_, wa) => {
        lines[lb].forEach((_, wb) => {
          if (la === lb && wb <= wa) return;
          for (const a of candidates[la][wa]) {
            for (const b of candidates[lb][wb]) {
              if (a.key !== b.key) continue;
              const minorA = lines[la][a.words[0]].minor;
              const minorB = lines[lb][b.words[0]].minor;
              if (minorA && minorB) continue;
              if ((minorA || minorB) && la !== lb) continue;
              if (la === lb && a.words.some((w) => b.words.includes(w))) {
                continue;
              }
              // Saying the same word again ("down, down") isn't a rhyme.
              if (phrase(lines[la], a.words) === phrase(lines[lb], b.words)) {
                continue;
              }
              offer(la, a.words, a.key);
              offer(lb, b.words, b.key);
            }
          }
        });
      });
    }
  }

  return lines.map((line, li) =>
    line.map((word, wi) => ({
      text: word.text,
      rhyme: best[li][wi]?.key ?? null,
    })),
  );
};
