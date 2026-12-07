import { useMemo, useRef, useState, type FormEvent } from "react";

import { searchSongs, stripTimestamps, type Song } from "../lyrics/lrclib";
import useReveal from "../hooks/useReveal";
import useRhymeAnalyzer from "../rhymes/useRhymeAnalyzer";
import useRhymeEdits from "../rhymes/useRhymeEdits";
import CopyButton from "./CopyButton";
import EditBar, { EditRhymesButton } from "./EditBar";
import PlayButton from "./PlayButton";
import RhymedLyrics from "./RhymedLyrics";
import SaveImageButton from "./SaveImageButton";
import Toolbar from "./Toolbar";

interface SearchVisualizerProps {
  onBack: () => void;
}

type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; songs: Song[] };

interface Selection {
  title: string;
  lyrics: string | null;
}

/** Find a song's lyrics on LRCLIB, or open a lyrics file, and see its rhymes. */
const SearchVisualizer = ({ onBack }: SearchVisualizerProps) => {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<SearchState>({ status: "idle" });
  const [selection, setSelection] = useState<Selection | null>(null);
  const analyze = useRhymeAnalyzer();
  const outputRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(
    () => (analyze && selection?.lyrics ? analyze(selection.lyrics) : []),
    [analyze, selection],
  );
  const editor = useRhymeEdits(lines);
  const reveal = useReveal(lines.flat().length);

  const choose = (next: Selection | null) => {
    reveal.stop();
    setSelection(next);
  };

  const handleSearch = async (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;

    choose(null);
    setSearch({ status: "loading" });
    try {
      setSearch({ status: "done", songs: await searchSongs(query.trim()) });
    } catch {
      setSearch({
        status: "error",
        message: "Couldn't reach the lyrics service. Try again in a bit.",
      });
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    choose({
      title: file.name,
      lyrics: stripTimestamps(await file.text()),
    });
  };

  if (selection) {
    return (
      <main className="screen">
        <Toolbar title={selection.title} onBack={() => choose(null)}>
          <PlayButton
            playing={reveal.playing}
            onPlay={reveal.play}
            onPause={reveal.pause}
            disabled={!selection.lyrics || !analyze || editor.editing}
          />
          <EditRhymesButton editor={editor} disabled={!selection.lyrics} />
          <CopyButton target={outputRef} disabled={!selection.lyrics} />
          <SaveImageButton
            lines={editor.lines}
            colors={editor.colors}
            title={selection.title}
            disabled={!selection.lyrics}
          />
        </Toolbar>
        <div className="panel">
          {!selection.lyrics ? (
            <p className="notice">No lyrics for this one.</p>
          ) : analyze ? (
            <>
              {editor.editing && <EditBar editor={editor} />}
              <RhymedLyrics
                ref={outputRef}
                lines={editor.lines}
                colors={editor.colors}
                revealedWords={
                  editor.editing ? undefined : (reveal.revealed ?? undefined)
                }
                onWordClick={editor.editing ? editor.clickWord : undefined}
                selected={editor.selected}
              />
            </>
          ) : (
            <p className="notice">Loading the rhyming dictionary...</p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="screen">
      <Toolbar title="Search" onBack={onBack} />
      <form className="search" onSubmit={handleSearch}>
        <input
          className="input"
          aria-label="Song search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Artist and song title"
          autoFocus
        />
        <button
          className="btn btn--primary"
          type="submit"
          disabled={search.status === "loading"}
        >
          {search.status === "loading" ? "Searching..." : "Search"}
        </button>
      </form>
      <label className="upload">
        <span>
          Or open a lyrics file <span className="muted">(.txt or .lrc)</span>
        </span>
        <input
          type="file"
          accept=".txt,.lrc,text/plain"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
      </label>

      {search.status === "error" && (
        <p className="notice notice--error" role="alert">
          {search.message}
        </p>
      )}
      {search.status === "done" && search.songs.length === 0 && (
        <p className="notice">No songs found. Try another search.</p>
      )}
      {search.status === "done" && search.songs.length > 0 && (
        <ul className="results">
          {search.songs.map((song) => (
            <li key={song.id}>
              <button
                className="result"
                onClick={() =>
                  choose({
                    title: `${song.track} by ${song.artist}`,
                    lyrics: song.lyrics,
                  })
                }
              >
                <span className="result__track">{song.track}</span>
                <span className="result__meta">
                  {song.artist}
                  {song.album && ` - ${song.album}`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default SearchVisualizer;
