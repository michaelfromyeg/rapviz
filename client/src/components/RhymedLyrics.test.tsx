import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import RhymedLyrics from "./RhymedLyrics";
import { word } from "../rhymes/testing";

test("words with the same rhyme share a highlight color", () => {
  render(
    <RhymedLyrics
      lines={[
        [word("cat", "AE:stop"), word("money", "AH.IY:open")],
        [word("hat", "AE:stop"), word("honey", "AH.IY:open")],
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
      lines={[[word("cat", "AE:stop"), word("money", "AH.IY:open")]]}
    />,
  );

  expect(screen.getByText("money").style.backgroundColor).not.toBe(
    screen.getByText("cat").style.backgroundColor,
  );
});

test("words without a rhyme are not highlighted", () => {
  render(<RhymedLyrics lines={[[word("lonely")]]} />);

  expect(screen.getByText("lonely").style.backgroundColor).toBe("");
});

test("the space between words of one rhyming phrase is highlighted too", () => {
  const { container } = render(
    <RhymedLyrics
      lines={[[word("pack", "multi:AE.AH.EH"), word("the", "multi:AE.AH.EH")]]}
    />,
  );

  expect(container.querySelector(".word-gap")?.getAttribute("style")).toBe(
    screen.getByText("pack").getAttribute("style"),
  );
});

test("while streaming, words past the revealed count wait for their highlight", () => {
  render(
    <RhymedLyrics
      lines={[[word("cat", "AE:stop")], [word("hat", "AE:stop")]]}
      revealedWords={1}
    />,
  );

  expect(screen.getByText("hat").style.backgroundColor).toBe("");
});

test("while streaming, revealed words keep the color they'll have at the end", () => {
  render(
    <RhymedLyrics
      lines={[[word("cat", "AE:stop")], [word("hat", "AE:stop")]]}
      revealedWords={1}
    />,
  );

  expect(screen.getByText("cat").style.backgroundColor).not.toBe("");
});

test("each line is labeled with its end-rhyme scheme letter", () => {
  const { container } = render(
    <RhymedLyrics
      lines={[[word("cat", "AE")], [word("hat", "AE")], [word("moon")]]}
    />,
  );

  expect(
    [...container.querySelectorAll(".output-line")].map((line) =>
      line.getAttribute("data-scheme"),
    ),
  ).toEqual(["A", "A", "X"]);
});

test("scheme letters stay out of the text, so copying doesn't pick them up", () => {
  const { container } = render(
    <RhymedLyrics lines={[[word("cat", "AE")], [word("hat", "AE")]]} />,
  );

  expect(container.textContent).toBe("cat hat ");
});

test("while streaming, a line's letter waits until the whole line is in", () => {
  const { container } = render(
    <RhymedLyrics
      lines={[[word("cat", "AE")], [word("nice"), word("hat", "AE")]]}
      revealedWords={2}
    />,
  );

  expect(
    container.querySelectorAll(".output-line")[1].hasAttribute("data-scheme"),
  ).toBe(false);
});

test("each syllable of a word is highlighted in its own rhyme's color", () => {
  render(
    <RhymedLyrics
      lines={[
        [
          word("that", "AE"),
          {
            text: "nasty",
            rhyme: "AE",
            syllables: [
              { text: "nas", rhyme: "AE" },
              { text: "ty", rhyme: "IY" },
            ],
          },
          word("party", "IY"),
        ],
      ]}
    />,
  );

  expect([
    screen.getByText("nas").style.backgroundColor,
    screen.getByText("ty").style.backgroundColor,
  ]).toEqual([
    screen.getByText("that").style.backgroundColor,
    screen.getByText("party").style.backgroundColor,
  ]);
});
