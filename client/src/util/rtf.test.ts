import { expect, test } from "vitest";

import { convertHtmlToRtf } from "./rtf";

test("keeps highlight colors, one color table entry per color, and line breaks", () => {
  const html =
    '<p class="output-line"><span class="word" style="background-color: rgb(255, 224, 102)">cat</span> <span class="word">in</span></p>' +
    '<p class="output-line"><span class="word" style="background-color: rgb(255, 224, 102)">hat</span></p>';

  expect(convertHtmlToRtf(html)).toBe(
    "{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}{\\colortbl ;\\red255\\green224\\blue102;}\\f0\\fs22 " +
      "{\\highlight1 cat} in\\par\n{\\highlight1 hat}\\par\n}",
  );
});

test("escapes characters RTF treats as control characters", () => {
  const html =
    '<p class="output-line"><span class="word">{back\\slash}</span></p>';

  expect(convertHtmlToRtf(html)).toContain("\\{back\\\\slash\\}\\par");
});

test("each syllable keeps its own highlight inside the word", () => {
  const html =
    '<p class="output-line"><span class="word">' +
    '<span class="syllable" style="background-color: rgb(255, 224, 102)">nas</span>' +
    '<span class="syllable" style="background-color: rgb(102, 204, 255)">ty</span>' +
    "</span></p>";

  expect(convertHtmlToRtf(html)).toContain(
    "{\\highlight1 nas}{\\highlight2 ty}\\par",
  );
});
