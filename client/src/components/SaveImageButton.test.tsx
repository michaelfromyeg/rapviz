import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";

import SaveImageButton from "./SaveImageButton";
import { word } from "../rhymes/testing";

test("says so when the image can't be made", async () => {
  // jsdom has no canvas, so rendering really does fail here.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  Object.defineProperty(document, "fonts", {
    value: { load: () => Promise.resolve([]) },
    configurable: true,
  });
  render(<SaveImageButton lines={[[word("cat", "AE:stop")]]} title="Mine" />);

  await userEvent.click(screen.getByRole("button", { name: "Save image" }));

  expect(
    await screen.findByRole("button", { name: "Couldn't save" }),
  ).toBeVisible();
});
