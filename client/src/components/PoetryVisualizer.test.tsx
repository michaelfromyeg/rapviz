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
