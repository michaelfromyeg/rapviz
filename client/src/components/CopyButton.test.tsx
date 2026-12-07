import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";

import CopyButton from "./CopyButton";

const renderWithTarget = () => {
  const target = createRef<HTMLDivElement>();
  render(
    <>
      <div ref={target}>
        <p className="output-line">
          <span className="word">bars</span>
        </p>
      </div>
      <CopyButton target={target} />
    </>,
  );
};

const stubClipboard = (write: () => Promise<void>) => {
  vi.stubGlobal(
    "ClipboardItem",
    class {
      constructor(public items: Record<string, Blob>) {}
    },
  );
  Object.defineProperty(navigator, "clipboard", {
    value: { write },
    configurable: true,
  });
};

afterEach(() => {
  vi.unstubAllGlobals();
});

test("confirms a successful copy on the button", async () => {
  stubClipboard(() => Promise.resolve());
  renderWithTarget();

  await userEvent.click(screen.getByRole("button", { name: "Copy" }));

  expect(screen.getByRole("button")).toHaveTextContent("Copied!");
});

test("says so when the browser refuses the copy", async () => {
  stubClipboard(() => Promise.reject(new DOMException("denied")));
  renderWithTarget();

  await userEvent.click(screen.getByRole("button", { name: "Copy" }));

  expect(screen.getByRole("button")).toHaveTextContent("Couldn't copy");
});
