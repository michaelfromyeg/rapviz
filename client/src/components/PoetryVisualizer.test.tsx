import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import PoetryVisualizer from "./PoetryVisualizer";

test("highlights rhyming words as you type", async () => {
  render(<PoetryVisualizer onBack={() => {}} />);
  const editor = await screen.findByLabelText("Lyrics");

  await userEvent.type(editor, "look at that cat{enter}nice hat");

  const cat = await screen.findByText("cat");
  expect(cat.style.backgroundColor).not.toBe("");
  expect(screen.getByText("hat").style.backgroundColor).toBe(
    cat.style.backgroundColor,
  );
});

test("leaves words without a rhyme unhighlighted", async () => {
  render(<PoetryVisualizer onBack={() => {}} />);
  const editor = await screen.findByLabelText("Lyrics");

  await userEvent.type(editor, "look at that cat{enter}nice hat");

  expect((await screen.findByText("nice")).style.backgroundColor).toBe("");
});

test("the example button fills in bars to try", async () => {
  render(<PoetryVisualizer onBack={() => {}} />);

  await userEvent.click(
    await screen.findByRole("button", { name: "Try an example" }),
  );

  expect(
    (screen.getByLabelText("Lyrics") as HTMLTextAreaElement).value,
  ).toMatch(/^Money in the bank/);
});

test("play streams the highlights in, starting from nothing", async () => {
  render(<PoetryVisualizer onBack={() => {}} />);
  await userEvent.type(
    await screen.findByLabelText("Lyrics"),
    "look at that cat{enter}nice hat",
  );
  await screen.findByText("cat");

  await userEvent.click(screen.getByRole("button", { name: "Play" }));

  expect(screen.getByText("cat").style.backgroundColor).toBe("");
});

test("typing while streaming shows every highlight again", async () => {
  render(<PoetryVisualizer onBack={() => {}} />);
  const editor = await screen.findByLabelText("Lyrics");
  await userEvent.type(editor, "look at that cat{enter}nice hat");
  await userEvent.click(screen.getByRole("button", { name: "Play" }));

  await userEvent.type(editor, " sat");

  expect((await screen.findByText("cat")).style.backgroundColor).not.toBe("");
});

test("while editing, clicking a word then another adds it to the rhyme", async () => {
  render(<PoetryVisualizer onBack={() => {}} />);
  await userEvent.type(
    await screen.findByLabelText("Lyrics"),
    "look at that cat{enter}a blue hat",
  );
  await userEvent.click(screen.getByRole("button", { name: "Edit rhymes" }));

  await userEvent.click(screen.getByRole("button", { name: "cat" }));
  await userEvent.click(screen.getByRole("button", { name: "blue" }));

  expect(screen.getByText("blue").style.backgroundColor).toBe(
    screen.getByText("cat").style.backgroundColor,
  );
});

test("remove highlight clears the picked word", async () => {
  render(<PoetryVisualizer onBack={() => {}} />);
  await userEvent.type(
    await screen.findByLabelText("Lyrics"),
    "look at that cat{enter}nice hat",
  );
  await userEvent.click(screen.getByRole("button", { name: "Edit rhymes" }));
  await userEvent.click(screen.getByRole("button", { name: "hat" }));

  await userEvent.click(
    screen.getByRole("button", { name: "Remove highlight" }),
  );

  expect(screen.getByText("hat").style.backgroundColor).toBe("");
});

test("fixes are remembered the next time the lyrics come up", async () => {
  const first = render(<PoetryVisualizer onBack={() => {}} />);
  await userEvent.type(
    await screen.findByLabelText("Lyrics"),
    "look at that cat{enter}nice hat",
  );
  await userEvent.click(screen.getByRole("button", { name: "Edit rhymes" }));
  await userEvent.click(screen.getByRole("button", { name: "hat" }));
  await userEvent.click(
    screen.getByRole("button", { name: "Remove highlight" }),
  );
  first.unmount();

  render(<PoetryVisualizer onBack={() => {}} />);
  await userEvent.type(
    await screen.findByLabelText("Lyrics"),
    "look at that cat{enter}nice hat",
  );

  expect((await screen.findByText("hat")).style.backgroundColor).toBe("");
});

test("reset brings back the detected rhymes", async () => {
  render(<PoetryVisualizer onBack={() => {}} />);
  await userEvent.type(
    await screen.findByLabelText("Lyrics"),
    "look at that cat{enter}nice hat",
  );
  await userEvent.click(screen.getByRole("button", { name: "Edit rhymes" }));
  await userEvent.click(screen.getByRole("button", { name: "hat" }));
  await userEvent.click(
    screen.getByRole("button", { name: "Remove highlight" }),
  );

  await userEvent.click(screen.getByRole("button", { name: "Reset" }));

  expect(screen.getByText("hat").style.backgroundColor).not.toBe("");
});

test("editing one rhyme doesn't recolor the others", async () => {
  render(<PoetryVisualizer onBack={() => {}} />);
  await userEvent.type(
    await screen.findByLabelText("Lyrics"),
    "look at that cat{enter}nice hat{enter}the bright light{enter}so tight",
  );
  const before = screen.getByText("cat").style.backgroundColor;
  await userEvent.click(screen.getByRole("button", { name: "Edit rhymes" }));

  // "look" comes before every other rhyme, so it moves light's rhyme first.
  await userEvent.click(screen.getByRole("button", { name: "light" }));
  await userEvent.click(screen.getByRole("button", { name: "look" }));

  expect(screen.getByText("cat").style.backgroundColor).toBe(before);
});

test("fixes saved by an older version of the analyzer are dropped", async () => {
  localStorage.setItem(
    "rapviz.rhymeEdits",
    JSON.stringify({ "nice hat\u00001": null }),
  );
  render(<PoetryVisualizer onBack={() => {}} />);

  await userEvent.type(
    await screen.findByLabelText("Lyrics"),
    "look at that cat{enter}nice hat",
  );

  expect((await screen.findByText("hat")).style.backgroundColor).not.toBe("");
});
