import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import App from "./App";

test("the welcome screen offers freestyle mode, which shows a lyrics editor", async () => {
  render(<App />);

  await userEvent.click(screen.getByRole("button", { name: "FREESTYLE" }));

  expect(screen.getByPlaceholderText("Enter your lyrics here!")).toBeVisible();
});

test("a cancelled Spotify login is explained on the welcome screen", async () => {
  window.history.replaceState(null, "", "/?error=access_denied");

  render(<App />);

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Spotify login was cancelled.",
  );
});
