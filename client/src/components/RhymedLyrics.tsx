import {
  forwardRef,
  Fragment,
  useEffect,
  useRef,
  type KeyboardEvent,
  type ReactElement,
} from "react";

import type { RhymedLine } from "../rhymes/analyze";
import { joinsNextWord, wordChips } from "../rhymes/chips";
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
                const shown = (index: number) =>
                  revealedWords === undefined ||
                  lineStart + index < revealedWords
                    ? line[index]
                    : undefined;
                const current = shown(wi);
                const chips = current
                  ? wordChips(current)
                  : [{ text: word.text, rhyme: null }];
                const joinsPrev =
                  wi > 0 && !!current && joinsNextWord(line[wi - 1], current);
                const joinsNext =
                  !!current && joinsNextWord(current, shown(wi + 1));
                const isSelected =
                  selected?.line === li && selected.word === wi;
                const className = [
                  "word",
                  onWordClick && "word--editable",
                  isSelected && "word--selected",
                ]
                  .filter(Boolean)
                  .join(" ");
                const gapColor = joinsNext
                  ? colors.get(chips[chips.length - 1].rhyme ?? "")
                  : undefined;
                return (
                  <Fragment key={wi}>
                    <span
                      className={className}
                      {...(onWordClick && {
                        role: "button",
                        tabIndex: 0,
                        "aria-pressed": isSelected,
                        onClick: () => onWordClick({ line: li, word: wi }),
                        onKeyDown: (event: KeyboardEvent) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onWordClick({ line: li, word: wi });
                          }
                        },
                      })}
                    >
                      {chips.map((chip, ci) => {
                        const color = chip.rhyme
                          ? colors.get(chip.rhyme)
                          : undefined;
                        if (!color) {
                          return (
                            <span key={ci} className="syllable">
                              {chip.text}
                            </span>
                          );
                        }
                        // Highlights that touch, inside a word or across a
                        // joined space, meet with square corners.
                        const first = ci === 0;
                        const last = ci === chips.length - 1;
                        const touchesPrev = first
                          ? joinsPrev
                          : !!chips[ci - 1].rhyme;
                        const touchesNext = last
                          ? joinsNext
                          : !!chips[ci + 1].rhyme;
                        const chipClass = [
                          "syllable syllable--rhyme",
                          first && !joinsPrev && "syllable--pad-start",
                          last && !joinsNext && "syllable--pad-end",
                          touchesPrev && "syllable--touches-prev",
                          touchesNext && "syllable--touches-next",
                        ]
                          .filter(Boolean)
                          .join(" ");
                        return (
                          <span
                            key={ci}
                            className={chipClass}
                            style={{ backgroundColor: color }}
                          >
                            {chip.text}
                          </span>
                        );
                      })}
                    </span>
                    {gapColor ? (
                      <span
                        className="word-gap"
                        style={{ backgroundColor: gapColor }}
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
