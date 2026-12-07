import { afterEach, expect, test, vi } from "vitest";

import { findSong, searchSongs, stripTimestamps } from "./lrclib";

const record = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  trackName: "Test Track",
  artistName: "Test Artist",
  albumName: "Test Album",
  duration: 180,
  instrumental: false,
  plainLyrics: "look at that cat\nnice hat",
  syncedLyrics: "[00:01.00] look at that cat\n[00:03.50] nice hat",
  ...overrides,
});

const stubFetch = (...responses: Response[]) => {
  const fetchMock = vi.fn();
  responses.forEach((response) => fetchMock.mockResolvedValueOnce(response));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

afterEach(() => {
  vi.unstubAllGlobals();
});

test("stripTimestamps drops LRC time tags and keeps the words", () => {
  expect(
    stripTimestamps("[00:01.00] look at that cat\n[00:03.50] nice hat"),
  ).toBe("look at that cat\nnice hat");
});

test("searchSongs sends the query and maps results to songs", async () => {
  const fetchMock = stubFetch(json([record()]));

  const songs = await searchSongs("test artist test track");

  expect(fetchMock.mock.calls[0][0]).toBe(
    "https://lrclib.net/api/search?q=test+artist+test+track",
  );
  expect(songs).toEqual([
    {
      id: 1,
      track: "Test Track",
      artist: "Test Artist",
      album: "Test Album",
      durationSec: 180,
      instrumental: false,
      lyrics: "look at that cat\nnice hat",
      syncedLyrics: "[00:01.00] look at that cat\n[00:03.50] nice hat",
    },
  ]);
});

test("songs with only synced lyrics get plain lyrics from them", async () => {
  stubFetch(json([record({ plainLyrics: null })]));

  const [song] = await searchSongs("anything");

  expect(song.lyrics).toBe("look at that cat\nnice hat");
});

test("searchSongs reports a failed request", async () => {
  stubFetch(new Response("oops", { status: 500 }));

  await expect(searchSongs("anything")).rejects.toThrow(
    "LRCLIB request failed (500)",
  );
});

test("findSong looks up exact metadata with a rounded duration", async () => {
  const fetchMock = stubFetch(json(record()));

  const song = await findSong({
    artist: "Test Artist",
    track: "Test Track",
    durationSec: 179.6,
  });

  expect(fetchMock.mock.calls[0][0]).toBe(
    "https://lrclib.net/api/get?artist_name=Test+Artist&track_name=Test+Track&duration=180",
  );
  expect(song?.track).toBe("Test Track");
});

test("findSong falls back to search when there's no exact match", async () => {
  stubFetch(
    new Response("", { status: 404 }),
    json([record({ trackName: "Close Enough" })]),
  );

  const song = await findSong({ artist: "Test Artist", track: "Test Track" });

  expect(song?.track).toBe("Close Enough");
});

test("findSong returns null when nothing matches", async () => {
  stubFetch(new Response("", { status: 404 }), json([]));

  const song = await findSong({ artist: "Nobody", track: "Nothing" });

  expect(song).toBeNull();
});
