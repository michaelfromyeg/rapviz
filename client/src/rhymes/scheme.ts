import type { RhymedLine } from "./analyze";

/** Marks a line whose ending rhymes with no other line ending in its stanza. */
export const NO_END_RHYME = "X";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWYZ";

/**
 * The end-rhyme scheme, one label per line (AABB, ABAB, AAXA...): lines whose
 * last words rhyme share a letter. Letters start over at each stanza (lines
 * between blank lines); blank lines get null.
 */
export const endRhymeScheme = (lines: RhymedLine[]): (string | null)[] => {
  const labels: (string | null)[] = lines.map(() => null);

  let start = 0;
  while (start < lines.length) {
    let end = start;
    while (end < lines.length && lines[end].length > 0) end++;

    const endings = lines
      .slice(start, end)
      .map((line) => line[line.length - 1].rhyme);
    const letters = new Map<string, string>();
    endings.forEach((ending, i) => {
      const rhymes =
        ending !== null &&
        endings.some((other, j) => j !== i && other === ending);
      if (!rhymes) {
        labels[start + i] = NO_END_RHYME;
        return;
      }
      if (!letters.has(ending)) {
        letters.set(ending, LETTERS[letters.size % LETTERS.length]);
      }
      labels[start + i] = letters.get(ending)!;
    });

    start = end + 1;
  }

  return labels;
};
