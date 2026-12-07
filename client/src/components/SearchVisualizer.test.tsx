import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";

import SearchVisualizer from "./SearchVisualizer";

const song = {
  id: 7,
  trackName: "Cat Song",
  artistName: "Test Artist",
  albumName: "Test Album",
  duration: 120,
  instrumental: false,
  plainLyrics: "look at that cat\nnice hat",
  syncedLyrics: null,
};

const respondWith = (response: Response | Error) => {
  vi.stubGlobal(
    "fetch",
    vi.fn(() =>
      response instanceof Error
        ? Promise.reject(response)
        : Promise.resolve(response),
    ),
  );
};

afterEach(() => {
  vi.unstubAllGlobals();
});

test("searching and picking a song shows its lyrics with rhymes highlighted", async () => {
  respondWith(new Response(JSON.stringify([song])));
  render(<SearchVisualizer onBack={() => {}} />);

  await userEvent.type(screen.getByLabelText("Song search"), "cat song{enter}");
  await userEvent.click(
    await screen.findByRole("button", { name: /Cat Song/ }),
  );

  const cat = await screen.findByText("cat");
  expect(screen.getByText("hat").style.backgroundColor).toBe(
    cat.style.backgroundColor,
  );
});

test("says so when the search finds nothing", async () => {
  respondWith(new Response(JSON.stringify([])));
  render(<SearchVisualizer onBack={() => {}} />);

  await userEvent.type(screen.getByLabelText("Song search"), "zzzz{enter}");

  expect(
    await screen.findByText("No songs found. Try another search."),
  ).toBeVisible();
});

test("shows an error when the lyrics service is unreachable", async () => {
  respondWith(new TypeError("Failed to fetch"));
  render(<SearchVisualizer onBack={() => {}} />);

  await userEvent.type(screen.getByLabelText("Song search"), "cat song{enter}");

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Couldn't reach the lyrics service. Try again in a bit.",
  );
});

test("says so when a song has no lyrics", async () => {
  respondWith(
    new Response(
      JSON.stringify([{ ...song, instrumental: true, plainLyrics: null }]),
    ),
  );
  render(<SearchVisualizer onBack={() => {}} />);

  await userEvent.type(screen.getByLabelText("Song search"), "cat song{enter}");
  await userEvent.click(
    await screen.findByRole("button", { name: /Cat Song/ }),
  );

  expect(await screen.findByText("No lyrics for this one.")).toBeVisible();
});

test("opening an .lrc file shows its lyrics without timestamps", async () => {
  render(<SearchVisualizer onBack={() => {}} />);
  const file = new File(
    ["[00:01.00] look at that cat\n[00:02.00] nice hat"],
    "mine.lrc",
    {
      type: "text/plain",
    },
  );

  await userEvent.upload(screen.getByLabelText(/open a lyrics file/), file);

  expect(await screen.findByText("mine.lrc")).toBeVisible();
  expect(await screen.findByText("cat")).toBeVisible();
  expect(screen.queryByText(/00:01/)).not.toBeInTheDocument();
});
