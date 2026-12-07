import { useDeferredValue, useMemo, useRef, useState } from "react";

import useRhymeAnalyzer from "../rhymes/useRhymeAnalyzer";
import CopyButton from "./CopyButton";
import RhymedLyrics from "./RhymedLyrics";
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

  return (
    <main className="screen">
      <Toolbar title="Freestyle" onBack={onBack}>
        <CopyButton target={outputRef} disabled={!lyrics} />
      </Toolbar>
      <div className="freestyle">
        <div className="panel">
          <textarea
            className="editor"
            aria-label="Lyrics"
            value={lyrics}
            onChange={(event) => setLyrics(event.target.value)}
            placeholder="Write your bars here, one line per bar..."
            spellCheck={false}
          />
          {!lyrics && (
            <button
              className="btn btn--ghost btn--small"
              onClick={() => setLyrics(EXAMPLE)}
            >
              Try an example
            </button>
          )}
        </div>
        <div className="panel">
          {!analyze ? (
            <p className="notice">Loading the rhyming dictionary...</p>
          ) : lyrics ? (
            <RhymedLyrics ref={outputRef} lines={lines} />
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
