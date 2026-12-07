import {
  forwardRef,
  Fragment,
  useEffect,
  useRef,
  type ReactElement,
} from "react";

import type { RhymedLine } from "../rhymes/analyze";

const COLORS = [
  "#ffe066",
  "#8ce99a",
  "#74c0fc",
  "#e599f7",
  "#ffa8a8",
  "#63e6be",
  "#ffc078",
  "#b197fc",
  "#c0eb75",
  "#99e9f2",
  "#faa2c1",
  "#dee2e6",
];

interface RhymedLyricsProps {
  lines: RhymedLine[];
  /** Index of the line being sung, for synced lyrics; kept scrolled into view. */
  activeLine?: number;
}

/** Lyrics with each rhyme sound highlighted in its own color. */
const RhymedLyrics = forwardRef<HTMLDivElement, RhymedLyricsProps>(
  ({ lines, activeLine }, ref): ReactElement => {
    const activeRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
      activeRef.current?.scrollIntoView?.({
        block: "center",
        behavior: "smooth",
      });
    }, [activeLine]);

    // Colors go out in order of first appearance so they stay put as you type.
    const colors = new Map<string, string>();
    for (const word of lines.flat()) {
      if (word.rhyme && !colors.has(word.rhyme)) {
        colors.set(word.rhyme, COLORS[colors.size % COLORS.length]);
      }
    }

    return (
      <div ref={ref} className="output">
        {lines.map((line, li) => (
          <p
            key={li}
            ref={li === activeLine ? activeRef : undefined}
            className={
              li === activeLine
                ? "output-line output-line--active"
                : "output-line"
            }
          >
            {line.map((word, wi) => (
              <Fragment key={wi}>
                <span
                  className={word.rhyme ? "word word--rhyme" : "word"}
                  style={
                    word.rhyme
                      ? { backgroundColor: colors.get(word.rhyme) }
                      : undefined
                  }
                >
                  {word.text}
                </span>{" "}
              </Fragment>
            ))}
          </p>
        ))}
      </div>
    );
  },
);

export default RhymedLyrics;
