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
