import { useCallback, useEffect, useState } from "react";

/** Roughly how fast words go by in a rap verse. */
export const WORD_INTERVAL_MS = 280;

/**
 * Steps through `total` words one at a time, for revealing rhymes the way
 * breakdown videos do. `revealed` is null when not streaming (show
 * everything).
 */
const useReveal = (total: number) => {
  const [revealed, setRevealed] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setRevealed((count) => {
        const next = (count ?? 0) + 1;
        if (next >= total) setPlaying(false);
        return Math.min(next, total);
      });
    }, WORD_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [playing, total]);

  const play = useCallback(() => {
    setRevealed((count) => (count === null || count >= total ? 0 : count));
    setPlaying(true);
  }, [total]);

  const pause = useCallback(() => setPlaying(false), []);

  const stop = useCallback(() => {
    setPlaying(false);
    setRevealed(null);
  }, []);

  return { revealed, playing, play, pause, stop };
};

export default useReveal;
