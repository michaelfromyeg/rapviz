import type { RhymedLine } from "../../analyze";
import type { ColoredWord } from "../score";
import annotations from "./songs.json";

/**
 * A verse labeled from the final frame of a Highlighted "Rhymes Highlighted"
 * video. The lyrics themselves aren't stored: each word is a position in the
 * LRCLIB entry's plain lyrics, so the benchmark reads the words (and their
 * line breaks, as the app would see them) from LRCLIB.
 */
export interface Song {
  name: string;
  title: string;
  artist: string;
  /** The YouTube video id the labels were read from. */
  video: string;
  lrclib: number;
  /** SHA-1 of the plain lyrics the positions point into. */
  lyricsSha1: string;
  split: "dev" | "heldout";
  /** [LRCLIB line, word in that line, video line, color ids]. */
  words: [number, number, number, number[]][];
}

export const SONGS = annotations as Song[];

/** As far apart as the analyzer looks for a rhyme. */
export const PAIR_WINDOW = 4;

/** Pairs each labeled word with the keys the analyzer gave its syllables. */
export const coloredWords = (
  song: Song,
  detected: RhymedLine[],
): ColoredWord[] =>
  song.words.map(([lyricLine, index, videoLine, colors]) => {
    const word = detected[lyricLine]?.[index];
    if (!word) {
      throw new Error(`${song.name}: no word ${index} on line ${lyricLine}`);
    }
    const rhymes = word.syllables.flatMap((s) => (s.rhyme ? [s.rhyme] : []));
    return { line: videoLine, colors, rhymes };
  });
