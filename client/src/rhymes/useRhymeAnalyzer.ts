import { useEffect, useState } from "react";

import { analyzeRhymes, type RhymedLine } from "./analyze";
import { createPronouncer } from "./pronounce";

export type RhymeAnalyzer = (lyrics: string) => RhymedLine[];

/**
 * Loads the pronouncing dictionary (a few MB, so it's split into its own
 * chunk and fetched on first use) and returns an analyzer, or null while it
 * loads.
 */
const useRhymeAnalyzer = (): RhymeAnalyzer | null => {
  const [analyzer, setAnalyzer] = useState<RhymeAnalyzer | null>(null);

  useEffect(() => {
    let cancelled = false;

    import("cmu-pronouncing-dictionary").then(({ dictionary }) => {
      if (cancelled) return;
      const pronounce = createPronouncer(dictionary);
      setAnalyzer(() => (lyrics: string) => analyzeRhymes(lyrics, pronounce));
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return analyzer;
};

export default useRhymeAnalyzer;
