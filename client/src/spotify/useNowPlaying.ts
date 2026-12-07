import { useEffect, useState } from "react";

import { getAccessToken } from "./auth";
import { getNowPlaying, type NowPlaying } from "./player";

const POLL_MS = 5000;
const TICK_MS = 250;

type NowPlayingState =
  | { status: "loading" }
  | { status: "loggedOut" }
  | { status: "error"; message: string }
  | { status: "ready"; nowPlaying: NowPlaying | null; fetchedAt: number };

/**
 * Polls Spotify for the current track. Between polls, playback progress is
 * advanced locally so synced lyrics move smoothly.
 */
const useNowPlaying = (): {
  state: NowPlayingState;
  progressMs: number;
} => {
  const [state, setState] = useState<NowPlayingState>({ status: "loading" });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      try {
        const token = await getAccessToken();
        if (cancelled) return;
        if (!token) {
          setState({ status: "loggedOut" });
          return;
        }
        const nowPlaying = await getNowPlaying(token);
        if (!cancelled) {
          setState({ status: "ready", nowPlaying, fetchedAt: Date.now() });
        }
      } catch {
        if (!cancelled) {
          setState({
            status: "error",
            message: "Couldn't reach Spotify. Retrying...",
          });
        }
      }
    };

    poll();
    const pollTimer = setInterval(poll, POLL_MS);
    const tickTimer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => {
      cancelled = true;
      clearInterval(pollTimer);
      clearInterval(tickTimer);
    };
  }, []);

  let progressMs = 0;
  if (state.status === "ready" && state.nowPlaying) {
    const { nowPlaying, fetchedAt } = state;
    const elapsed = nowPlaying.isPlaying ? Math.max(0, now - fetchedAt) : 0;
    progressMs = Math.min(
      nowPlaying.durationMs,
      nowPlaying.progressMs + elapsed,
    );
  }

  return { state, progressMs };
};

export default useNowPlaying;
