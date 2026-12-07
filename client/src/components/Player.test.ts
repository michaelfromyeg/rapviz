import { expect, test } from "vitest";

import { formatTime } from "./Player";

test("formats milliseconds as minutes and zero-padded seconds", () => {
  expect(formatTime(187_000)).toBe("3:07");
});

test("rounds partial seconds down", () => {
  expect(formatTime(59_999)).toBe("0:59");
});
