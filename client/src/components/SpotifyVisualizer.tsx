import { useEffect, useMemo, useRef, useState } from "react";

import { activeLineAt, parseLrc } from "../lyrics/lrc";
import { findSong, type Song } from "../lyrics/lrclib";
import useRhymeAnalyzer from "../rhymes/useRhymeAnalyzer";
import useRhymeEdits from "../rhymes/useRhymeEdits";
import { getAccessToken, logout } from "../spotify/auth";
import { getDisplayName } from "../spotify/player";
import useNowPlaying from "../spotify/useNowPlaying";
import CopyButton from "./CopyButton";
import EditBar, { EditRhymesButton } from "./EditBar";
import Player from "./Player";
import RhymedLyrics from "./RhymedLyrics";
import SaveImageButton from "./SaveImageButton";
import Toolbar from "./Toolbar";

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
  const [displayName, setDisplayName] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAccessToken()
      .then((token) => (token ? getDisplayName(token) : null))
      .then((name) => {
        if (!cancelled) setDisplayName(name);
      })
      // The greeting is a nicety; the screen works without it.
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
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
  const editor = useRhymeEdits(lines);
  // With synced lyrics, rhymes light up as each line is sung.
  const revealedWords =
    activeLine === undefined
      ? undefined
      : lines.slice(0, activeLine + 1).flat().length;

  const handleLogout = () => {
    logout();
    onBack();
  };

  let body;
  if (state.status === "loading") {
    body = <p className="notice">Connecting to Spotify...</p>;
  } else if (state.status === "loggedOut") {
    body = (
      <p className="notice">Your Spotify session expired. Log in again.</p>
    );
  } else if (state.status === "error") {
    body = (
      <p className="notice notice--error" role="alert">
        {state.message}
      </p>
    );
  } else if (!nowPlaying) {
    body = (
      <p className="notice">
        Nothing playing. Start a song on Spotify and it'll show up here.
      </p>
    );
  } else {
    body = (
      <div className="spotify">
        <Player
          nowPlaying={nowPlaying}
          progressMs={progressMs}
          synced={song ? timedLines !== null : null}
        />
        <div className="panel">
          {lyricsState.status === "loading" && (
            <p className="notice">Finding lyrics...</p>
          )}
          {lyricsState.status === "missing" && (
            <p className="notice">No lyrics found for this song.</p>
          )}
          {lyricsState.status === "error" && (
            <p className="notice notice--error" role="alert">
              Couldn't reach the lyrics service.
            </p>
          )}
          {song && analyze && (
            <>
              {editor.editing && <EditBar editor={editor} />}
              <RhymedLyrics
                ref={outputRef}
                lines={editor.lines}
                colors={editor.colors}
                activeLine={activeLine}
                revealedWords={editor.editing ? undefined : revealedWords}
                onWordClick={editor.editing ? editor.clickWord : undefined}
                selected={editor.selected}
              />
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <main className="screen">
      <Toolbar
        title={displayName ? `Hi, ${displayName}!` : "Spotify"}
        onBack={onBack}
      >
        <EditRhymesButton editor={editor} disabled={!song} />
        <CopyButton target={outputRef} disabled={!song} />
        <SaveImageButton
          lines={editor.lines}
          colors={editor.colors}
          title={
            nowPlaying
              ? `${nowPlaying.track} by ${nowPlaying.artist}`
              : "rapviz"
          }
          disabled={!song}
        />
        <button className="btn btn--ghost" onClick={handleLogout}>
          Log out
        </button>
      </Toolbar>
      {body}
    </main>
  );
};

export default SpotifyVisualizer;
