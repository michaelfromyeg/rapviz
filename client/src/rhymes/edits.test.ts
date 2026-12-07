import { expect, test } from "vitest";

import type { RhymedLine } from "./analyze";
import { applyEdits, editKey, paint, resetEdits } from "./edits";
import { word } from "./testing";

const line = (...words: [string, string | null][]): RhymedLine =>
  words.map(([text, rhyme]) => word(text, rhyme));

test("an edit changes the rhyme of the word it names", () => {
  const lines = [line(["blue", null], ["cat", "AE:stop"])];

  const edited = applyEdits(lines, { [editKey(lines[0], 0)]: "AE:stop" });

  expect(edited[0].map((word) => word.rhyme)).toEqual(["AE:stop", "AE:stop"]);
});

test("an edit to null removes a highlight", () => {
  const lines = [line(["cat", "AE:stop"])];

  const edited = applyEdits(lines, { [editKey(lines[0], 0)]: null });

  expect(edited[0][0].rhyme).toBeNull();
});

test("an edit follows its line when the line repeats, like a chorus", () => {
  const chorus = line(["we", null], ["go", "OW:open"]);
  const lines = [chorus, line(["then", null]), chorus];

  const edited = applyEdits(lines, { [editKey(chorus, 1)]: null });

  expect([edited[0][1].rhyme, edited[2][1].rhyme]).toEqual([null, null]);
});

test("an edit is kept when other lines change around it", () => {
  const before = [line(["cat", "AE:stop"])];
  const edits = { [editKey(before[0], 0)]: null };
  const after = [line(["new", null], ["line", null]), line(["cat", "AE:stop"])];

  expect(applyEdits(after, edits)[1][0].rhyme).toBeNull();
});

test("painting gives the target the picked word's rhyme", () => {
  const lines = [line(["cat", "AE:stop"], ["dog", null])];

  const edits = paint(
    lines,
    {},
    { line: 0, word: 0 },
    { line: 0, word: 1 },
    () => "new",
  );

  expect(applyEdits(lines, edits)[0][1].rhyme).toBe("AE:stop");
});

test("painting a word that already has the rhyme takes it out", () => {
  const lines = [line(["cat", "AE:stop"], ["hat", "AE:stop"])];

  const edits = paint(
    lines,
    {},
    { line: 0, word: 0 },
    { line: 0, word: 1 },
    () => "new",
  );

  expect(applyEdits(lines, edits)[0][1].rhyme).toBeNull();
});

test("picking a plain word starts a new rhyme shared with the target", () => {
  const lines = [line(["orange", null]), line(["door", null], ["hinge", null])];

  const edits = paint(
    lines,
    {},
    { line: 0, word: 0 },
    { line: 1, word: 1 },
    () => "custom:1",
  );

  expect(
    applyEdits(lines, edits)
      .flat()
      .map((word) => word.rhyme),
  ).toEqual(["custom:1", null, "custom:1"]);
});

test("reset drops the edits for these lyrics and keeps the rest", () => {
  const mine = line(["cat", "AE:stop"]);
  const other = line(["dog", null]);
  const edits = { [editKey(mine, 0)]: null, [editKey(other, 0)]: "x" };

  expect(resetEdits([mine], edits)).toEqual({ [editKey(other, 0)]: "x" });
});
