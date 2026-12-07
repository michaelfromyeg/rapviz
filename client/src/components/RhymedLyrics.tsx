import {
  forwardRef,
  Fragment,
  useEffect,
  useRef,
  type KeyboardEvent,
  type ReactElement,
} from "react";

import type { RhymedLine } from "../rhymes/analyze";
import { assignColors } from "../rhymes/colors";
import type { WordRef } from "../rhymes/edits";
import { endRhymeScheme } from "../rhymes/scheme";

interface RhymedLyricsProps {
  lines: RhymedLine[];
  /** Index of the line being sung, for synced lyrics; kept scrolled into view. */
  activeLine?: number;
  /**
   * When streaming, only this many words (counted through the whole song)
   * show their highlight; the rest wait their turn. Undefined shows all.
   */
  revealedWords?: number;
  /** Makes words clickable, for fixing rhymes by hand. */
  onWordClick?: (word: WordRef) => void;
  /** The word picked while fixing rhymes, outlined. */
  selected?: WordRef | null;
  /** Colors per rhyme; defaults to first-appearance order in `lines`. */
  colors?: Map<string, string>;
}

/** Lyrics with each rhyme sound highlighted in its own color. */
const RhymedLyrics = forwardRef<HTMLDivElement, RhymedLyricsProps>(
  (
    {
      lines,
      activeLine,
      revealedWords,
      onWordClick,
      selected,
      colors: colorsProp,
    },
    ref,
  ): ReactElement => {
    const activeRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
      activeRef.current?.scrollIntoView?.({
        block: "center",
        behavior: "smooth",
      });
    }, [activeLine]);

    const colors = colorsProp ?? assignColors(lines);

    const scheme = endRhymeScheme(lines);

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
              // Drawn by CSS so the letters stay out of copied lyrics.
              data-scheme={
                revealedWords === undefined ||
                lineStart + line.length <= revealedWords
                  ? (scheme[li] ?? undefined)
                  : undefined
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
                  onWordClick && "word--editable",
                  selected?.line === li &&
                    selected.word === wi &&
                    "word--selected",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <Fragment key={wi}>
                    <span
                      className={className}
                      {...(onWordClick && {
                        role: "button",
                        tabIndex: 0,
                        "aria-pressed":
                          selected?.line === li && selected.word === wi,
                        onClick: () => onWordClick({ line: li, word: wi }),
                        onKeyDown: (event: KeyboardEvent) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onWordClick({ line: li, word: wi });
                          }
                        },
                      })}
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
