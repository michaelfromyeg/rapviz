import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import SpotifyVisualizer from "./SpotifyVisualizer";

const nowPlaying = {
  currently_playing_type: "track",
  is_playing: false,
  progress_ms: 2500,
  item: {
    id: "abc",
    name: "Cat Song",
    duration_ms: 120000,
    artists: [{ name: "Test Artist" }],
    album: { name: "Pets", images: [] },
  },
};

const lrclibSong = {
  id: 7,
  trackName: "Cat Song",
  artistName: "Test Artist",
  albumName: "Pets",
  duration: 120,
  instrumental: false,
  plainLyrics: "look at that cat\nnice hat",
  syncedLyrics: "[00:01.00] look at that cat\n[00:02.00] nice hat",
};

const stubServices = (
  spotify: Response,
  lrclib: (url: string) => Response,
  profile = new Response(JSON.stringify({ display_name: null })),
) => {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      if (url === "https://api.spotify.com/v1/me") {
        return Promise.resolve(profile.clone());
      }
      return Promise.resolve(
        url.startsWith("https://api.spotify.com")
          ? spotify.clone()
          : lrclib(url),
      );
    }),
  );
};

beforeEach(() => {
  localStorage.setItem(
    "rapviz.spotify.tokens",
    JSON.stringify({
      accessToken: "a",
      refreshToken: "r",
      expiresAt: Date.now() + 3_600_000,
    }),
  );
});

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

test("shows the playing track's lyrics with rhymes highlighted", async () => {
  stubServices(
    new Response(JSON.stringify(nowPlaying)),
    () => new Response(JSON.stringify(lrclibSong)),
  );

  render(<SpotifyVisualizer onBack={() => {}} />);

  const cat = await screen.findByText("cat");
  expect(screen.getByText("hat").style.backgroundColor).toBe(
    cat.style.backgroundColor,
  );
});

test("marks the line being sung in synced lyrics", async () => {
  stubServices(
    new Response(JSON.stringify(nowPlaying)),
    () => new Response(JSON.stringify(lrclibSong)),
  );

  render(<SpotifyVisualizer onBack={() => {}} />);

  expect((await screen.findByText("nice")).closest("p")).toHaveClass(
    "output-line--active",
  );
});

test("tells the user to play something when nothing is playing", async () => {
  stubServices(new Response(null, { status: 204 }), () => new Response("[]"));

  render(<SpotifyVisualizer onBack={() => {}} />);

  expect(await screen.findByText(/Nothing playing/)).toBeVisible();
});

test("says so when there are no lyrics for the track", async () => {
  stubServices(new Response(JSON.stringify(nowPlaying)), (url) =>
    url.includes("/api/get")
      ? new Response("", { status: 404 })
      : new Response("[]"),
  );

  render(<SpotifyVisualizer onBack={() => {}} />);

  expect(
    await screen.findByText("No lyrics found for this song."),
  ).toBeVisible();
});

test("greets the user by their Spotify name", async () => {
  stubServices(
    new Response(JSON.stringify(nowPlaying)),
    () => new Response(JSON.stringify(lrclibSong)),
    new Response(JSON.stringify({ display_name: "Mic" })),
  );

  render(<SpotifyVisualizer onBack={() => {}} />);

  expect(
    await screen.findByRole("heading", { name: "Hi, Mic!" }),
  ).toBeVisible();
});

test("says when the lyrics follow along with the song", async () => {
  stubServices(
    new Response(JSON.stringify(nowPlaying)),
    () => new Response(JSON.stringify(lrclibSong)),
  );

  render(<SpotifyVisualizer onBack={() => {}} />);

  expect(await screen.findByText("Lyrics synced")).toBeVisible();
});

test("says when the lyrics can't follow along", async () => {
  stubServices(
    new Response(JSON.stringify(nowPlaying)),
    () => new Response(JSON.stringify({ ...lrclibSong, syncedLyrics: null })),
  );

  render(<SpotifyVisualizer onBack={() => {}} />);

  expect(await screen.findByText("Lyrics not synced")).toBeVisible();
});

test("shows elapsed and total time", async () => {
  stubServices(
    new Response(JSON.stringify(nowPlaying)),
    () => new Response(JSON.stringify(lrclibSong)),
  );

  render(<SpotifyVisualizer onBack={() => {}} />);

  expect(await screen.findByText("0:02")).toBeVisible();
  expect(screen.getByText("2:00")).toBeVisible();
});
