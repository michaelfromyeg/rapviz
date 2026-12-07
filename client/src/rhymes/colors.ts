import type { RhymedLine } from "./analyze";

const PALETTE = [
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

/**
 * A highlight color per rhyme sound, handed out in order of first appearance
 * so colors stay put as lyrics grow. Shared by the page and image export.
 */
export const assignColors = (lines: RhymedLine[]): Map<string, string> => {
  const colors = new Map<string, string>();
  for (const word of lines.flat()) {
    if (word.rhyme && !colors.has(word.rhyme)) {
      colors.set(word.rhyme, PALETTE[colors.size % PALETTE.length]);
    }
  }
  return colors;
};
