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
  /**
   * When streaming, only this many words (counted through the whole song)
   * show their highlight; the rest wait their turn. Undefined shows all.
   */
  revealedWords?: number;
}

/** Lyrics with each rhyme sound highlighted in its own color. */
const RhymedLyrics = forwardRef<HTMLDivElement, RhymedLyricsProps>(
  ({ lines, activeLine, revealedWords }, ref): ReactElement => {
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

    const lineStarts: number[] = [];
    let wordCount = 0;
    for (const line of lines) {
      lineStarts.push(wordCount);
      wordCount += line.length;
    }

    return (
      <div
        ref={ref}
        className={
          activeLine === undefined ? "output" : "output output--synced"
        }
      >
        {lines.map((line, li) => {
          const lineStart = lineStarts[li];
          return (
            <p
              key={li}
              ref={li === activeLine ? activeRef : undefined}
              className={
                li === activeLine
                  ? "output-line output-line--active"
                  : "output-line"
              }
            >
              {line.map((word, wi) => {
                const rhymeAt = (index: number) =>
                  revealedWords === undefined ||
                  lineStart + index < revealedWords
                    ? (line[index]?.rhyme ?? null)
                    : null;
                const rhyme = rhymeAt(wi);
                const color = rhyme ? colors.get(rhyme) : undefined;
                // Adjacent words that rhyme as one phrase share one highlight.
                const joinsNext = !!rhyme && rhymeAt(wi + 1) === rhyme;
                const joinsPrev = !!rhyme && rhymeAt(wi - 1) === rhyme;
                const className = [
                  "word",
                  rhyme && "word--rhyme",
                  joinsPrev && "word--joins-prev",
                  joinsNext && "word--joins-next",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <Fragment key={wi}>
                    <span
                      className={className}
                      style={color ? { backgroundColor: color } : undefined}
                    >
                      {word.text}
                    </span>
                    {joinsNext ? (
                      <span
                        className="word-gap"
                        style={{ backgroundColor: color }}
                      >
                        {" "}
                      </span>
                    ) : (
                      " "
                    )}
                  </Fragment>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  },
);

export default RhymedLyrics;
