import { useDeferredValue, useMemo, useRef, useState } from "react";

import useReveal from "../hooks/useReveal";
import useRhymeAnalyzer from "../rhymes/useRhymeAnalyzer";
import useRhymeEdits from "../rhymes/useRhymeEdits";
import CopyButton from "./CopyButton";
import EditBar, { EditRhymesButton } from "./EditBar";
import PlayButton from "./PlayButton";
import RhymedLyrics from "./RhymedLyrics";
import SaveImageButton from "./SaveImageButton";
import Toolbar from "./Toolbar";

// Original bars, written for this demo.
const EXAMPLE = `Money in the bank but my honey want a funny man
Rollin' through the city with a plan up in my hand
Spit a hot verse, put a curse on the worst
Every rhyme that I write is a crime from the first
Pack the bread, smash the head, now we chasin' it instead`;

interface PoetryVisualizerProps {
  onBack: () => void;
}

const PoetryVisualizer = ({ onBack }: PoetryVisualizerProps) => {
  const [lyrics, setLyrics] = useState("");
  const deferredLyrics = useDeferredValue(lyrics);
  const analyze = useRhymeAnalyzer();
  const outputRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(
    () => (analyze ? analyze(deferredLyrics) : []),
    [analyze, deferredLyrics],
  );
  const editor = useRhymeEdits(lines);
  const reveal = useReveal(lines.flat().length);

  const handleChange = (value: string) => {
    // Editing mid-stream would reveal a moving target; show everything instead.
    reveal.stop();
    setLyrics(value);
  };

  return (
    <main className="screen">
      <Toolbar title="Freestyle" onBack={onBack}>
        <PlayButton
          playing={reveal.playing}
          onPlay={reveal.play}
          onPause={reveal.pause}
          disabled={!lyrics || !analyze || editor.editing}
        />
        <EditRhymesButton editor={editor} disabled={!lyrics} />
        <CopyButton target={outputRef} disabled={!lyrics} />
        <SaveImageButton
          lines={editor.lines}
          colors={editor.colors}
          title="My bars"
          disabled={!lyrics}
        />
      </Toolbar>
      <div className="freestyle">
        <div className="panel">
          <textarea
            className="editor"
            aria-label="Lyrics"
            value={lyrics}
            onChange={(event) => handleChange(event.target.value)}
            placeholder="Write your bars here, one line per bar..."
            spellCheck={false}
          />
          {!lyrics && (
            <button
              className="btn btn--ghost btn--small"
              onClick={() => handleChange(EXAMPLE)}
            >
              Try an example
            </button>
          )}
        </div>
        <div className="panel">
          {!analyze ? (
            <p className="notice">Loading the rhyming dictionary...</p>
          ) : lyrics ? (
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
            <p className="notice">
              Rhymes show up here as you type. Matching colors share a sound.
            </p>
          )}
        </div>
      </div>
    </main>
  );
};

export default PoetryVisualizer;
