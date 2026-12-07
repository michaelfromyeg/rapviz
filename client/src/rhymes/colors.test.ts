import { expect, test } from "vitest";

import { assignColors } from "./colors";

test("gives each rhyme sound its own color in order of first appearance", () => {
  const colors = assignColors([
    [
      { text: "cat", rhyme: "AE:stop" },
      { text: "money", rhyme: "AH.IY:open" },
    ],
    [{ text: "hat", rhyme: "AE:stop" }],
  ]);

  expect([...colors]).toEqual([
    ["AE:stop", "#ffe066"],
    ["AH.IY:open", "#8ce99a"],
  ]);
});

test("words without a rhyme don't take a color", () => {
  expect(assignColors([[{ text: "lonely", rhyme: null }]]).size).toBe(0);
});

test("rhymes from later sources never take an earlier source's colors", () => {
  const detected = [
    [{ text: "cat", rhyme: "AE:stop" }],
    [{ text: "go", rhyme: "OW:open" }],
  ];
  const edited = [
    [{ text: "cat", rhyme: "custom:1" }],
    [{ text: "go", rhyme: "OW:open" }],
  ];

  const colors = assignColors(detected, edited);

  expect(colors.get("OW:open")).toBe("#8ce99a");
});
