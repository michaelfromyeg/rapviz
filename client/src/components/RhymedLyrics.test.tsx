import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import RhymedLyrics from "./RhymedLyrics";

test("words with the same rhyme share a highlight color", () => {
  render(
    <RhymedLyrics
      lines={[
        [
          { text: "cat", rhyme: "AE:stop" },
          { text: "money", rhyme: "AH.IY:open" },
        ],
        [
          { text: "hat", rhyme: "AE:stop" },
          { text: "honey", rhyme: "AH.IY:open" },
        ],
      ]}
    />,
  );

  expect(screen.getByText("hat").style.backgroundColor).toBe(
    screen.getByText("cat").style.backgroundColor,
  );
});

test("different rhymes get different colors", () => {
  render(
    <RhymedLyrics
      lines={[
        [
          { text: "cat", rhyme: "AE:stop" },
          { text: "money", rhyme: "AH.IY:open" },
        ],
      ]}
    />,
  );

  expect(screen.getByText("money").style.backgroundColor).not.toBe(
    screen.getByText("cat").style.backgroundColor,
  );
});

test("words without a rhyme are not highlighted", () => {
  render(<RhymedLyrics lines={[[{ text: "lonely", rhyme: null }]]} />);

  expect(screen.getByText("lonely").style.backgroundColor).toBe("");
});

test("the space between words of one rhyming phrase is highlighted too", () => {
  const { container } = render(
    <RhymedLyrics
      lines={[
        [
          { text: "pack", rhyme: "multi:AE.AH.EH" },
          { text: "the", rhyme: "multi:AE.AH.EH" },
        ],
      ]}
    />,
  );

  expect(container.querySelector(".word-gap")?.getAttribute("style")).toBe(
    screen.getByText("pack").getAttribute("style"),
  );
});

test("while streaming, words past the revealed count wait for their highlight", () => {
  render(
    <RhymedLyrics
      lines={[
        [{ text: "cat", rhyme: "AE:stop" }],
        [{ text: "hat", rhyme: "AE:stop" }],
      ]}
      revealedWords={1}
    />,
  );

  expect(screen.getByText("hat").style.backgroundColor).toBe("");
});

test("while streaming, revealed words keep the color they'll have at the end", () => {
  render(
    <RhymedLyrics
      lines={[
        [{ text: "cat", rhyme: "AE:stop" }],
        [{ text: "hat", rhyme: "AE:stop" }],
      ]}
      revealedWords={1}
    />,
  );

  expect(screen.getByText("cat").style.backgroundColor).not.toBe("");
});
