import { useMemo, useRef } from "react";

import useRhymeAnalyzer from "../rhymes/useRhymeAnalyzer";
import { copyRichText } from "../util/copyRichText";
import Player from "./Player";
import RhymedLyrics from "./RhymedLyrics";

const RhymeVisualizer = ({
  onBack,
  lyrics,
  item,
  isPlaying,
  progressMs,
}: any) => {
  const analyze = useRhymeAnalyzer();
  const outputRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(
    () => (analyze && lyrics ? analyze(lyrics) : []),
    [analyze, lyrics],
  );

  if (!lyrics) {
    return null;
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
        >
          COPY
        </button>
      </div>
      <div className="rap-wrapper">
        <Player item={item} isPlaying={isPlaying} progressMs={progressMs} />
        <RhymedLyrics ref={outputRef} lines={lines} />
      </div>
    </div>
  );
};

export default RhymeVisualizer;
