import { expect, test } from "vitest";

import { layoutLyrics } from "./layout";
import { word } from "../rhymes/testing";

// Every character is 10 wide, so positions are easy to read.
const measure = (text: string) => text.length * 10;

test("places words left to right with a space between them", () => {
  const layout = layoutLyrics([[word("nice"), word("hat")]], measure, 500, 60);

  expect(layout.words.map(({ x, y }) => [x, y])).toEqual([
    [0, 0],
    [50, 0],
  ]);
});

test("wraps a word that would overflow onto the next row", () => {
  const layout = layoutLyrics(
    [[word("look"), word("at"), word("that")]],
    measure,
    75,
    60,
  );

  expect(layout.words[2]).toMatchObject({ x: 0, y: 60 });
});

test("each lyric line starts a new row, and blank lines keep their height", () => {
  const layout = layoutLyrics(
    [[word("one")], [], [word("two")]],
    measure,
    500,
    60,
  );

  expect(layout.words[1].y).toBe(120);
  expect(layout.height).toBe(180);
});

test("neighbors in the same rhyme on one row join their highlights", () => {
  const layout = layoutLyrics(
    [[word("pack", "multi"), word("the", "multi"), word("bread")]],
    measure,
    500,
    60,
  );

  expect(layout.words.map((word) => word.joinsNext)).toEqual([
    true,
    false,
    false,
  ]);
});

test("a rhyme that wraps across rows doesn't join over the break", () => {
  const layout = layoutLyrics(
    [[word("pack", "multi"), word("the", "multi")]],
    measure,
    60,
    60,
  );

  expect(layout.words[0].joinsNext).toBe(false);
});

test("a word's highlights are placed one after another inside it", () => {
  const layout = layoutLyrics(
    [
      [
        {
          text: "nasty",
          rhyme: "AE",
          syllables: [
            { text: "nas", rhyme: "AE" },
            { text: "ty", rhyme: "IY" },
          ],
        },
      ],
    ],
    measure,
    500,
    60,
  );

  expect(
    layout.words[0].chips.map(({ text, x, width }) => [text, x, width]),
  ).toEqual([
    ["nas", 0, 30],
    ["ty", 30, 20],
  ]);
});

test("a wider word gap spaces words further apart", () => {
  const layout = layoutLyrics(
    [[word("nice"), word("hat")]],
    measure,
    500,
    60,
    22,
  );

  expect(layout.words[1].x).toBe(62);
});

test("each placed word knows which lyric line it came from", () => {
  const layout = layoutLyrics(
    [[word("one")], [], [word("two")]],
    measure,
    500,
    60,
  );

  expect(layout.words.map((word) => word.line)).toEqual([0, 2]);
});
