import { afterEach, expect, test, vi } from "vitest";

import { getDisplayName, getNowPlaying } from "./player";

afterEach(() => {
  vi.unstubAllGlobals();
});

const respond = (status: number, body?: unknown) =>
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      new Response(body === undefined ? null : JSON.stringify(body), {
        status,
      }),
    ),
  );

test("maps the playing track", async () => {
  respond(200, {
    currently_playing_type: "track",
    is_playing: true,
    progress_ms: 4200,
    item: {
      id: "abc",
      name: "Cat Song",
      duration_ms: 120000,
      artists: [{ name: "First" }, { name: "Second" }],
      album: { name: "Pets", images: [{ url: "https://img/cover.jpg" }] },
      external_urls: { spotify: "https://open.spotify.com/track/abc" },
    },
  });

  expect(await getNowPlaying("token")).toEqual({
    id: "abc",
    track: "Cat Song",
    artist: "First, Second",
    album: "Pets",
    albumArtUrl: "https://img/cover.jpg",
    durationMs: 120000,
    progressMs: 4200,
    isPlaying: true,
    url: "https://open.spotify.com/track/abc",
  });
});

test("returns null when nothing is playing", async () => {
  respond(204);

  expect(await getNowPlaying("token")).toBeNull();
});

test("returns null for podcasts, which have no lyrics", async () => {
  respond(200, {
    currently_playing_type: "episode",
    is_playing: true,
    item: null,
  });

  expect(await getNowPlaying("token")).toBeNull();
});

test("reports a failed request", async () => {
  respond(401, { error: { status: 401 } });

  await expect(getNowPlaying("token")).rejects.toThrow(
    "Spotify request failed (401)",
  );
});

test("getDisplayName returns the user's display name", async () => {
  respond(200, { id: "u1", display_name: "Mic" });

  expect(await getDisplayName("token")).toBe("Mic");
});

test("getDisplayName returns null when the user hasn't set one", async () => {
  respond(200, { id: "u1", display_name: null });

  expect(await getDisplayName("token")).toBeNull();
});
