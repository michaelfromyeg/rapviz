import { expect, test } from "vitest";

import { activeLineAt, parseLrc } from "./lrc";

test("parses timestamps into milliseconds and keeps the text", () => {
  expect(parseLrc("[00:01.50] look at that cat\n[01:02.25] nice hat")).toEqual([
    { startMs: 1500, text: "look at that cat" },
    { startMs: 62250, text: "nice hat" },
  ]);
});

test("skips metadata tags and lines without timestamps", () => {
  expect(parseLrc("[ar: Someone]\nno time here\n[00:02.00] hello")).toEqual([
    { startMs: 2000, text: "hello" },
  ]);
});

test("a line with several timestamps appears once per timestamp, in time order", () => {
  expect(parseLrc("[00:10.00][00:01.00] la la\n[00:05.00] verse")).toEqual([
    { startMs: 1000, text: "la la" },
    { startMs: 5000, text: "verse" },
    { startMs: 10000, text: "la la" },
  ]);
});

test("activeLineAt is -1 before the first line starts", () => {
  const lines = [
    { startMs: 1000, text: "one" },
    { startMs: 2000, text: "two" },
  ];

  expect(activeLineAt(lines, 500)).toBe(-1);
});

test("activeLineAt picks the latest line that has started", () => {
  const lines = [
    { startMs: 1000, text: "one" },
    { startMs: 2000, text: "two" },
    { startMs: 3000, text: "three" },
  ];

  expect(activeLineAt(lines, 2500)).toBe(1);
});
