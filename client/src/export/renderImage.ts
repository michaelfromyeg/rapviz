import type { RhymedLine } from "../rhymes/analyze";
import { assignColors } from "../rhymes/colors";
import { endRhymeScheme, NO_END_RHYME } from "../rhymes/scheme";
import { layoutLyrics } from "./layout";

const WIDTH = 1080;
const PADDING = 72;
const FONT_SIZE = 34;
const LINE_HEIGHT = 60;
const FONT = '"Sen Variable", system-ui, sans-serif';

/**
 * Draws highlighted lyrics onto a shareable PNG card: title, lyrics with the
 * same colors as the page, and a footer with the site's address.
 */
export const renderLyricsImage = async (
  lines: RhymedLine[],
  title: string,
  colors: Map<string, string> = assignColors(lines),
): Promise<Blob> => {
  await document.fonts.load(`700 ${FONT_SIZE}px ${FONT}`);

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas isn't available");

  context.font = `${FONT_SIZE}px ${FONT}`;
  const padX = 5;
  // Room for highlight padding: neighboring chips stay apart, plain words
  // don't spread out much.
  const wordGap = context.measureText(" ").width + padX;
  const layout = layoutLyrics(
    lines,
    (text) => context.measureText(text).width,
    WIDTH - PADDING * 2,
    LINE_HEIGHT,
    wordGap,
  );

  const headerHeight = 110;
  const footerHeight = 90;
  canvas.width = WIDTH;
  canvas.height = PADDING + headerHeight + layout.height + footerHeight;

  const background = context.createRadialGradient(
    WIDTH / 2,
    0,
    0,
    WIDTH / 2,
    0,
    canvas.height,
  );
  background.addColorStop(0, "#c2410c");
  background.addColorStop(0.45, "#7a1f04");
  background.addColorStop(1, "#2a0d05");
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.textBaseline = "middle";
  context.fillStyle = "#fdf2e9";
  context.font = `700 48px ${FONT}`;
  context.fillText(title, PADDING, PADDING + 30, WIDTH - PADDING * 2);

  const top = PADDING + headerHeight;

  // End-rhyme letters in the left margin, beside each line's first row.
  const scheme = endRhymeScheme(lines);
  context.textAlign = "center";
  context.font = `700 22px ${FONT}`;
  layout.words.forEach((word, i) => {
    const label = scheme[word.line];
    if (!label || layout.words[i - 1]?.line === word.line) return;
    context.fillStyle =
      label === NO_END_RHYME ? "rgba(253, 242, 233, 0.5)" : "#ffb020";
    context.fillText(label, PADDING / 2, top + word.y + LINE_HEIGHT / 2);
  });
  context.textAlign = "start";

  context.font = `${FONT_SIZE}px ${FONT}`;

  layout.words.forEach((word, i) => {
    const midY = top + word.y + LINE_HEIGHT / 2;
    const joinsPrev = layout.words[i - 1]?.joinsNext ?? false;
    word.chips.forEach((chip, ci) => {
      const color = chip.rhyme ? colors.get(chip.rhyme) : undefined;
      const left = PADDING + word.x + chip.x;
      if (color) {
        // Highlights that touch, inside a word or across a joined space,
        // meet edge to edge with square corners.
        const first = ci === 0;
        const last = ci === word.chips.length - 1;
        const touchesPrev = first ? joinsPrev : !!word.chips[ci - 1].rhyme;
        const touchesNext = last ? word.joinsNext : !!word.chips[ci + 1].rhyme;
        const padLeft = first && !joinsPrev ? padX : 0;
        const padRight = last && !word.joinsNext ? padX : 0;
        const extra = last && word.joinsNext ? wordGap : 0;
        const radius = 8;
        context.fillStyle = color;
        context.beginPath();
        context.roundRect(
          left - padLeft,
          midY - FONT_SIZE * 0.7,
          chip.width + padLeft + padRight + extra,
          FONT_SIZE * 1.4,
          [
            touchesPrev ? 0 : radius,
            touchesNext ? 0 : radius,
            touchesNext ? 0 : radius,
            touchesPrev ? 0 : radius,
          ],
        );
        context.fill();
      }
      context.fillStyle = color ? "#1a0a05" : "#fdf2e9";
      context.fillText(chip.text, left, midY);
    });
  });

  context.fillStyle = "rgba(253, 242, 233, 0.7)";
  context.font = `24px ${FONT}`;
  context.fillText(
    "Rhymes found with rapviz.michaeldemar.co",
    PADDING,
    canvas.height - footerHeight / 2 - 10,
  );

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Export failed"))),
      "image/png",
    ),
  );
};
