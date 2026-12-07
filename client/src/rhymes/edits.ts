import type { RhymedLine } from "./analyze";

/**
 * The user's corrections to the detected rhymes: for a word (identified by
 * its line's text and its position in the line), the rhyme key it should
 * have, or null for no highlight. Keying by line text means a correction
 * follows the line wherever it appears (a repeated chorus) and survives edits
 * to other lines.
 */
export type RhymeEdits = Record<string, string | null>;

export interface WordRef {
  line: number;
  word: number;
}

const lineText = (line: RhymedLine) => line.map((word) => word.text).join(" ");

export const editKey = (line: RhymedLine, word: number) =>
  `${lineText(line)}\u0000${word}`;

/** The lyrics with the user's corrections applied on top of the analysis. */
export const applyEdits = (
  lines: RhymedLine[],
  edits: RhymeEdits,
): RhymedLine[] =>
  lines.map((line) =>
    line.map((word, wi) => {
      const key = editKey(line, wi);
      if (!(key in edits)) return word;
      // A corrected word is highlighted whole, in the color the user picked.
      const rhyme = edits[key];
      return { ...word, rhyme, syllables: [{ text: word.text, rhyme }] };
    }),
  );

/**
 * What clicking `target` does while `brush` is picked: give it the brush's
 * rhyme, or take that rhyme off if it already has it. A brush with no rhyme
 * starts a new one, shared by both words.
 */
export const paint = (
  lines: RhymedLine[],
  edits: RhymeEdits,
  brush: WordRef,
  target: WordRef,
  newKey: () => string,
): RhymeEdits => {
  const brushLine = lines[brush.line];
  const targetLine = lines[target.line];
  const next = { ...edits };

  let rhyme = brushLine[brush.word].rhyme;
  if (!rhyme) {
    rhyme = newKey();
    next[editKey(brushLine, brush.word)] = rhyme;
  }

  next[editKey(targetLine, target.word)] =
    targetLine[target.word].rhyme === rhyme ? null : rhyme;
  return next;
};

/** Edits with the corrections for `lines` dropped, others kept. */
export const resetEdits = (
  lines: RhymedLine[],
  edits: RhymeEdits,
): RhymeEdits => {
  const prefixes = new Set(lines.map((line) => `${lineText(line)}\u0000`));
  return Object.fromEntries(
    Object.entries(edits).filter(
      ([key]) => ![...prefixes].some((prefix) => key.startsWith(prefix)),
    ),
  );
};
