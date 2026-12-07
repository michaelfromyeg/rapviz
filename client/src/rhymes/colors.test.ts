import { expect, test } from "vitest";

import { assignColors } from "./colors";
import { word } from "./testing";

test("gives each rhyme sound its own color in order of first appearance", () => {
  const colors = assignColors([
    [word("cat", "AE:stop"), word("money", "AH.IY:open")],
    [word("hat", "AE:stop")],
  ]);

  expect([...colors]).toEqual([
    ["AE:stop", "#ffe066"],
    ["AH.IY:open", "#8ce99a"],
  ]);
});

test("words without a rhyme don't take a color", () => {
  expect(assignColors([[word("lonely")]]).size).toBe(0);
});

test("rhymes from later sources never take an earlier source's colors", () => {
  const detected = [[word("cat", "AE:stop")], [word("go", "OW:open")]];
  const edited = [[word("cat", "custom:1")], [word("go", "OW:open")]];

  const colors = assignColors(detected, edited);

  expect(colors.get("OW:open")).toBe("#8ce99a");
});
