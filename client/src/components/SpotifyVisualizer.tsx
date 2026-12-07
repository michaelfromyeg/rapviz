import { useEffect, useMemo, useRef, useState } from "react";

import { activeLineAt, parseLrc } from "../lyrics/lrc";
import { findSong, type Song } from "../lyrics/lrclib";
import useRhymeAnalyzer from "../rhymes/useRhymeAnalyzer";
import { logout } from "../spotify/auth";
import useNowPlaying from "../spotify/useNowPlaying";
import { copyRichText } from "../util/copyRichText";
import Player from "./Player";
import RhymedLyrics from "./RhymedLyrics";

interface SpotifyVisualizerProps {
  onBack: () => void;
}

type LyricsState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error" }
  | { status: "ready"; song: Song };

/** Rhymes for whatever's playing on Spotify, following along when synced. */
const SpotifyVisualizer = ({ onBack }: SpotifyVisualizerProps) => {
  const { state, progressMs } = useNowPlaying();
  const nowPlaying = state.status === "ready" ? state.nowPlaying : null;
  const analyze = useRhymeAnalyzer();
  const outputRef = useRef<HTMLDivElement>(null);
  const [lyrics, setLyrics] = useState<{
    trackId: string;
    state: LyricsState;
  } | null>(null);

  const trackId = nowPlaying?.id;
  useEffect(() => {
    if (!nowPlaying || !trackId) return;
    let cancelled = false;
    const { artist, track, album, durationMs } = nowPlaying;

    findSong({
      artist: artist.split(", ")[0],
      track,
      album,
      durationSec: durationMs / 1000,
    })
      .then((song) => {
        if (cancelled) return;
        setLyrics({
          trackId,
          state: song?.lyrics
            ? { status: "ready", song }
            : { status: "missing" },
        });
      })
      .catch(() => {
        if (!cancelled) setLyrics({ trackId, state: { status: "error" } });
      });

    return () => {
      cancelled = true;
    };
    // Only refetch when the track changes, not on every progress poll.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId]);

  const lyricsState: LyricsState =
    lyrics && lyrics.trackId === trackId ? lyrics.state : { status: "loading" };
  const song = lyricsState.status === "ready" ? lyricsState.song : null;

  const timedLines = useMemo(
    () => (song?.syncedLyrics ? parseLrc(song.syncedLyrics) : null),
    [song],
  );
  const lines = useMemo(() => {
    if (!analyze || !song) return [];
    const text = timedLines
      ? timedLines.map((line) => line.text).join("\n")
      : (song.lyrics ?? "");
    return analyze(text);
  }, [analyze, song, timedLines]);
  const activeLine = timedLines
    ? activeLineAt(timedLines, progressMs)
    : undefined;

  const handleLogout = () => {
    logout();
    onBack();
  };

  let body;
  if (state.status === "loading") {
    body = <p className="message">Connecting to Spotify...</p>;
  } else if (state.status === "loggedOut") {
    body = (
      <p className="message">Your Spotify session expired. Log in again.</p>
    );
  } else if (state.status === "error") {
    body = (
      <p className="message" role="alert">
        {state.message}
      </p>
    );
  } else if (!nowPlaying) {
    body = (
      <p className="message">
        Nothing playing. Start a song on Spotify and it'll show up here.
      </p>
    );
  } else {
    body = (
      <div className="spotify">
        <Player nowPlaying={nowPlaying} progressMs={progressMs} />
        {lyricsState.status === "loading" && (
          <p className="message">Finding lyrics...</p>
        )}
        {lyricsState.status === "missing" && (
          <p className="message">No lyrics found for this song.</p>
        )}
        {lyricsState.status === "error" && (
          <p className="message" role="alert">
            Couldn't reach the lyrics service.
          </p>
        )}
        {song && analyze && (
          <RhymedLyrics ref={outputRef} lines={lines} activeLine={activeLine} />
        )}
      </div>
    );
  }

  return (
    <div className="visualizer">
      <h3>Go listen to something!</h3>
      <div className="actions">
        <button className="btn" onClick={onBack}>
          BACK
        </button>
        <button
          className="btn"
          onClick={() => outputRef.current && copyRichText(outputRef.current)}
          disabled={!song}
        >
          COPY
        </button>
        <button className="btn" onClick={handleLogout}>
          LOG OUT
        </button>
      </div>
      {body}
    </div>
  );
};

export default SpotifyVisualizer;
