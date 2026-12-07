import { dictionary } from "cmu-pronouncing-dictionary";
import { describe, expect, test } from "vitest";

import { analyzeRhymes } from "../../analyze";
import { createPronouncer } from "../../pronounce";
import { scoreColorPairs, type Score } from "../score";
import { coloredWords, PAIR_WINDOW, SONGS, type Song } from "./songs";

// Filled by `npm run bench:real`, which fetches the lyrics from LRCLIB.
const cached = import.meta.glob<{ plainLyrics: string }>(
  "/.cache/lrclib/*.json",
  { eager: true, import: "default" },
);
const lyricsFor = (song: Song) => cached[`/.cache/lrclib/${song.lrclib}.json`];

const pronounce = createPronouncer(dictionary);
const verbose = Boolean(import.meta.env.BENCH_VERBOSE);

const score = (song: Song, show: boolean): Score => {
  // fetch-lyrics.mjs only caches lyrics whose SHA-1 matches the labels.
  const lyrics = lyricsFor(song).plainLyrics;
  const result = scoreColorPairs(
    coloredWords(song, analyzeRhymes(lyrics, pronounce)),
    PAIR_WINDOW,
  );
  if (!show) return result;
  console.log(
    `${song.name.padEnd(12)} P=${result.precision.toFixed(2)} R=${result.recall.toFixed(2)} F1=${result.f1.toFixed(2)}  (+${result.truePairs} -${result.falsePairs} miss ${result.missedPairs})`,
  );
  if (verbose) printComparison(song, lyrics);
  return result;
};

/** Each lyric line with the gold colors and the analyzer's keys, for tuning. */
const printComparison = (song: Song, lyrics: string) => {
  const detected = analyzeRhymes(lyrics, pronounce);
  const gold = new Map(
    song.words.map(([line, index, , colors]) => [`${line}:${index}`, colors]),
  );
  const shown = detected
    .map((line, li) =>
      line
        .map((word, wi) => {
          const colors = gold.get(`${li}:${wi}`);
          if (!colors) return word.text;
          const g = colors.length ? colors.join(",") : "-";
          return `${word.syllables.map((s) => `${s.text}:${s.rhyme ?? "-"}`).join("|")}[${g}]`;
        })
        .join(" "),
    )
    .filter((line) => line.includes("["))
    .join("\n    ");
  console.log(`    ${shown}`);
};

const total = (scores: Score[]) => {
  const sum = (key: "truePairs" | "falsePairs" | "missedPairs") =>
    scores.reduce((n, s) => n + s[key], 0);
  const tp = sum("truePairs");
  const precision = tp / (tp + sum("falsePairs") || 1);
  const recall = tp / (tp + sum("missedPairs") || 1);
  return {
    precision,
    recall,
    f1: (2 * precision * recall) / (precision + recall || 1),
  };
};

const report = (split: Song["split"]) => {
  const songs = SONGS.filter((song) => song.split === split);
  const missing = songs.filter((song) => !lyricsFor(song));
  expect(
    missing.map((s) => s.name),
    "run `npm run bench:real`",
  ).toEqual([]);
  // Held-out songs only as a total: looking at them one by one while tuning
  // would turn them into dev songs.
  const scores = songs.map((song) => score(song, split === "dev"));
  const t = total(scores);
  console.log(
    `${split.toUpperCase()} P=${t.precision.toFixed(3)} R=${t.recall.toFixed(3)} F1=${t.f1.toFixed(3)}`,
  );
  return t;
};

// Floors sit a little under today's scores (dev 0.681, held-out 0.630). The
// word-level engine scored 0.648 / 0.574, and before tuning on these songs
// 0.457 / 0.312. Tune on dev with BENCH_VERBOSE=1; look at held-out only as a
// total, and only once you're done.
describe.skipIf(!import.meta.env.REAL_BENCH)("real songs", () => {
  test("dev", () => {
    expect(report("dev").f1).toBeGreaterThanOrEqual(0.66);
  });

  test("held out", () => {
    expect(report("heldout").f1).toBeGreaterThanOrEqual(0.61);
  });
});
