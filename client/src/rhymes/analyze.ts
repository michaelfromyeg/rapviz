import type { Pronouncer } from "./pronounce";

export interface RhymedWord {
  text: string;
  /**
   * Words with the same key rhyme with each other; null if the word has no
   * rhyme partner nearby. Keys describe the shared sound (e.g. "AH.IY:open"),
   * so the same sound gets the same key across the whole song.
   */
  rhyme: string | null;
}

export type RhymedLine = RhymedWord[];

/** How many lines apart two words can be and still count as rhyming. */
const LINE_WINDOW = 4;

/**
 * Short function words. Their vowels still take part in multisyllabic runs,
 * but they never carry stress and never rhyme on their own ("the" / "a").
 */
const FUNCTION_WORDS = new Set(
  (
    "a an the and or but if of to in on at by for from with as is am are was " +
    "were be been it its i me my we us our you your he him his she her they " +
    "them their this that these those so no not do does did up out than then " +
    "just like oh uh um yeah ya"
  ).split(" "),
);

interface Syllable {
  vowel: string;
  stressed: boolean;
  coda: string[];
  wordIndex: number;
  wordFinal: boolean;
}

interface Word {
  text: string;
  normalized: string;
  syllables: Syllable[];
}

interface Line {
  words: Word[];
  syllables: Syllable[];
}

const NASALS = new Set(["M", "N", "NG"]);
const STOPS = new Set(["P", "B", "T", "D", "K", "G"]);
const LIQUIDS = new Set(["L", "R"]);

/** Consonants that sound alike enough at the end of a word for a slant rhyme. */
const codaClass = (coda: string[]): string => {
  const first = coda[0];
  if (!first) return "open";
  if (NASALS.has(first)) return "nasal";
  if (STOPS.has(first)) return "stop";
  if (LIQUIDS.has(first)) return "liquid";
  return "fricative";
};

const normalize = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z']/g, "")
    .replace(/^'+|'+$/g, "");

const parseLine = (raw: string, pronounce: Pronouncer): Line => {
  const words: Word[] = [];
  const syllables: Syllable[] = [];

  for (const text of raw.split(/\s+/).filter(Boolean)) {
    const wordIndex = words.length;
    const normalized = normalize(text);
    const isFunctionWord = FUNCTION_WORDS.has(normalized);
    const wordSyllables: Syllable[] = [];

    for (const phone of pronounce(text) ?? []) {
      const stress = phone.match(/(\d)$/)?.[1];
      if (stress !== undefined) {
        wordSyllables.push({
          vowel: phone.slice(0, -1),
          stressed: stress !== "0" && !isFunctionWord,
          coda: [],
          wordIndex,
          wordFinal: false,
        });
      } else if (wordSyllables.length > 0) {
        wordSyllables[wordSyllables.length - 1].coda.push(phone);
      }
    }

    if (wordSyllables.length > 0) {
      wordSyllables[wordSyllables.length - 1].wordFinal = true;
    }

    words.push({ text, normalized, syllables: wordSyllables });
    syllables.push(...wordSyllables);
  }

  return { words, syllables };
};

/**
 * The sound a word rhymes on: its vowels from the last stressed syllable on,
 * plus the class of its final consonants. "money" and "honey" share
 * "AH.IY:open"; "time" and "mind" share "AY:nasal".
 */
const rhymeTail = (word: Word): { key: string; length: number } | null => {
  const { syllables } = word;
  let start = -1;
  for (let i = syllables.length - 1; i >= 0; i--) {
    if (syllables[i].stressed) {
      start = i;
      break;
    }
  }
  if (start === -1) return null;

  const tail = syllables.slice(start);
  const vowels = tail.map((s) => s.vowel).join(".");
  return {
    key: `${vowels}:${codaClass(tail[tail.length - 1].coda)}`,
    length: tail.length,
  };
};

interface Match {
  key: string;
  /** Longer matches win when a word is part of several. */
  strength: number;
}

/**
 * Finds runs of matching vowel sounds that span several words, like
 * "hold 'em" / "Texas" or "mom's spaghetti" / "palms are sweaty".
 */
const findMultisyllabicRuns = (
  a: Line,
  b: Line,
  sameLine: boolean,
  onRun: (aWords: number[], bWords: number[], match: Match) => void,
) => {
  const sa = a.syllables;
  const sb = b.syllables;

  for (let i = 0; i < sa.length; i++) {
    for (let j = sameLine ? i + 1 : 0; j < sb.length; j++) {
      const isRunStart =
        i === 0 || j === 0 || sa[i - 1].vowel !== sb[j - 1].vowel;
      if (!isRunStart || sa[i].vowel !== sb[j].vowel) continue;

      let length = 0;
      while (
        i + length < sa.length &&
        j + length < sb.length &&
        (!sameLine || i + length < j) &&
        sa[i + length].vowel === sb[j + length].vowel
      ) {
        length++;
      }

      // Trim the run back to where both sides end a word, so a match never
      // stops in the middle of one.
      while (
        length > 0 &&
        !(sa[i + length - 1].wordFinal && sb[j + length - 1].wordFinal)
      ) {
        length--;
      }

      const runA = sa.slice(i, i + length);
      const runB = sb.slice(j, j + length);
      const stressedA = runA.filter((s) => s.stressed).length;
      const stressedB = runB.filter((s) => s.stressed).length;
      if (length < 3 || stressedA < 2 || stressedB < 2) continue;

      const aWords = [...new Set(runA.map((s) => s.wordIndex))];
      const bWords = [...new Set(runB.map((s) => s.wordIndex))];
      const phrase = (line: Line, indices: number[]) =>
        indices.map((k) => line.words[k].normalized).join(" ");
      // A repeated phrase (a hook, "down, down, down") isn't a rhyme.
      if (phrase(a, aWords) === phrase(b, bWords)) continue;

      onRun(aWords, bWords, {
        key: `multi:${runA.map((s) => s.vowel).join(".")}`,
        strength: length,
      });
    }
  }
};

/**
 * Marks the words in some lyrics that rhyme with a nearby word: perfect
 * rhymes, slant rhymes (same vowels, similar final consonants), and
 * multisyllabic rhymes that span several words.
 */
export const analyzeRhymes = (
  lyrics: string,
  pronounce: Pronouncer,
): RhymedLine[] => {
  const lines = lyrics.split("\n").map((raw) => parseLine(raw, pronounce));
  const best: (Match | null)[][] = lines.map((line) =>
    line.words.map(() => null),
  );

  const offer = (lineIndex: number, wordIndex: number, match: Match) => {
    const current = best[lineIndex][wordIndex];
    if (!current || match.strength > current.strength) {
      best[lineIndex][wordIndex] = match;
    }
  };

  const tails = lines.map((line) => line.words.map(rhymeTail));

  for (let li = 0; li < lines.length; li++) {
    for (let lj = li; lj < Math.min(lines.length, li + LINE_WINDOW + 1); lj++) {
      const a = lines[li];
      const b = lines[lj];

      a.words.forEach((wordA, wi) => {
        const tailA = tails[li][wi];
        if (!tailA) return;

        b.words.forEach((wordB, wj) => {
          if (li === lj && wj <= wi) return;
          const tailB = tails[lj][wj];
          if (!tailB || tailA.key !== tailB.key) return;
          if (wordA.normalized === wordB.normalized) return;

          const match = { key: tailA.key, strength: tailA.length };
          offer(li, wi, match);
          offer(lj, wj, match);
        });
      });

      findMultisyllabicRuns(a, b, li === lj, (aWords, bWords, match) => {
        aWords.forEach((wi) => offer(li, wi, match));
        bWords.forEach((wj) => offer(lj, wj, match));
      });
    }
  }

  return lines.map((line, li) =>
    line.words.map((word, wi) => ({
      text: word.text,
      rhyme: best[li][wi]?.key ?? null,
    })),
  );
};
