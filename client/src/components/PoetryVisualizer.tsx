import { useDeferredValue, useMemo, useRef, useState } from "react";

import useRhymeAnalyzer from "../rhymes/useRhymeAnalyzer";
import { copyRichText } from "../util/copyRichText";
import RhymedLyrics from "./RhymedLyrics";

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
    <div className="freestyle">
      <h3>Write some lyrics!</h3>
      <div className="actions">
        <button className="btn" onClick={onBack}>
          BACK
        </button>
        <button
          className="btn"
          onClick={() => outputRef.current && copyRichText(outputRef.current)}
          disabled={!lyrics}
        >
          COPY
        </button>
      </div>
      <textarea
        aria-label="Lyrics"
        value={lyrics}
        onChange={(event) => setLyrics(event.target.value)}
        placeholder="Enter your lyrics here!"
        rows={8}
      />
      {analyze ? (
        <RhymedLyrics ref={outputRef} lines={lines} />
      ) : (
        <p className="loading">Loading the rhyming dictionary...</p>
      )}
    </div>
  );
};

export default PoetryVisualizer;
