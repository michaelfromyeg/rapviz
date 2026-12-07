import type { RhymedLine } from "../rhymes/analyze";

export interface PlacedWord {
  text: string;
  /** Which lyric line the word is from. */
  line: number;
  rhyme: string | null;
  x: number;
  y: number;
  width: number;
  /** The next word on the same row shares this rhyme, so highlights join. */
  joinsNext: boolean;
}

export interface LyricsLayout {
  words: PlacedWord[];
  height: number;
}

/**
 * Positions words for drawing, wrapping lines wider than `maxWidth`. `y` is
 * the top of each row. Blank lines keep their height, like on the page.
 * `wordGap` defaults to a space; widen it to leave room for highlight padding.
 */
export const layoutLyrics = (
  lines: RhymedLine[],
  measure: (text: string) => number,
  maxWidth: number,
  lineHeight: number,
  wordGap = measure(" "),
): LyricsLayout => {
  const words: PlacedWord[] = [];
  let y = 0;

  lines.forEach((line, lineIndex) => {
    let x = 0;
    line.forEach((word) => {
      const width = measure(word.text);
      if (x > 0 && x + width > maxWidth) {
        x = 0;
        y += lineHeight;
      }
      const previous = words[words.length - 1];
      if (previous && previous.y === y && x > 0) {
        previous.joinsNext = !!word.rhyme && previous.rhyme === word.rhyme;
      }
      words.push({
        line: lineIndex,
        text: word.text,
        rhyme: word.rhyme,
        x,
        y,
        width,
        joinsNext: false,
      });
      x += width + wordGap;
    });
    y += lineHeight;
  });

  return { words, height: y };
};
