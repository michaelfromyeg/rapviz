import { dictionary } from "cmu-pronouncing-dictionary";
import { expect, test } from "vitest";

import { analyzeRhymes } from "../analyze";
import { createPronouncer } from "../pronounce";
import { parseVerse, scorePairs, type Score } from "./score";
import { HELD_OUT } from "./heldout";
import { HELD_OUT_2 } from "./heldout2";
import { VERSES } from "./verses";

const pronounce = createPronouncer(dictionary);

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

const run = (verses: Record<string, string>, verbose: boolean) =>
  Object.entries(verses).map(([name, annotated]) => {
    const { lyrics, groups } = parseVerse(annotated);
    const detected = analyzeRhymes(lyrics, pronounce);
    const score = scorePairs(groups, detected);
    if (verbose) {
      const shown = detected
        .map((line) =>
          line
            .map((w) => (w.rhyme ? `${w.text}<${w.rhyme}>` : w.text))
            .join(" "),
        )
        .join("\n    ");
      console.log(
        `${name.padEnd(14)} P=${score.precision.toFixed(2)} R=${score.recall.toFixed(2)} F1=${score.f1.toFixed(2)}  (+${score.truePairs} -${score.falsePairs} miss ${score.missedPairs})\n    ${shown}`,
      );
    }
    return score;
  });

const report = (name: string, scores: Score[]) => {
  const overall = total(scores);
  console.log(
    `${name} P=${overall.precision.toFixed(3)} R=${overall.recall.toFixed(3)} F1=${overall.f1.toFixed(3)}`,
  );
  return overall;
};

// These verses and labels are mine, written before there was real data: they
// say "bet" and "better" don't rhyme, that "talk" rhymes with "block", and
// that function words never do. Real songs (real/, `npm run bench:real`)
// disagreed, and the engine follows them now, so these scores dropped (dev
// 0.996 -> 0.748, held-out 0.959 -> 0.639 and 0.970 -> 0.656). Tune on the
// real songs; the floors here, a little under today's scores, only catch a
// change that breaks detection outright, and they run in CI where the real
// songs can't. Run with BENCH_VERBOSE=1 to see every verse.
test("rhyme detection on the dev verses", () => {
  const overall = report("DEV", run(VERSES, !!import.meta.env.BENCH_VERBOSE));
  expect(overall.f1).toBeGreaterThanOrEqual(0.72);
});

// Only the overall score: looking at held-out verses one by one while tuning
// would turn them into dev verses.
test("rhyme detection on the held-out verses", () => {
  const overall = report("HELD-OUT", run(HELD_OUT, false));
  expect(overall.f1).toBeGreaterThanOrEqual(0.6);
});

test("rhyme detection on the second held-out verses", () => {
  const overall = report("HELD-OUT-2", run(HELD_OUT_2, false));
  expect(overall.f1).toBeGreaterThanOrEqual(0.62);
});
