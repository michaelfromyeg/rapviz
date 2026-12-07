const API = "https://lrclib.net/api";
// LRCLIB asks clients to identify themselves.
const HEADERS = {
  "Lrclib-Client": "rapviz (https://github.com/michaelfromyeg/rapviz)",
};

export interface Song {
  id: number;
  track: string;
  artist: string;
  album: string;
  durationSec: number;
  instrumental: boolean;
  /** Plain lyrics text, one line per line; null if LRCLIB has none. */
  lyrics: string | null;
  /** LRC-format lyrics with timestamps; null if LRCLIB has none. */
  syncedLyrics: string | null;
}

interface LrclibRecord {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number;
  instrumental: boolean;
  plainLyrics: string | null;
  syncedLyrics: string | null;
}

const toSong = (record: LrclibRecord): Song => ({
  id: record.id,
  track: record.trackName,
  artist: record.artistName,
  album: record.albumName,
  durationSec: record.duration,
  instrumental: record.instrumental,
  lyrics: record.plainLyrics || stripTimestamps(record.syncedLyrics),
  syncedLyrics: record.syncedLyrics || null,
});

/** Turns LRC text into plain lyrics by dropping "[mm:ss.xx]" tags. */
export const stripTimestamps = (lrc: string | null): string | null =>
  lrc
    ? lrc
        .split("\n")
        .map((line) => line.replace(/\[[^\]]*\]/g, "").trim())
        .join("\n")
        .trim()
    : null;

const request = async (path: string, params: Record<string, string>) => {
  const response = await fetch(`${API}${path}?${new URLSearchParams(params)}`, {
    headers: HEADERS,
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`LRCLIB request failed (${response.status})`);
  }
  return response.json();
};

/** Free-text song search ("artist title"), best matches first. */
export const searchSongs = async (query: string): Promise<Song[]> => {
  const records: LrclibRecord[] =
    (await request("/search", { q: query })) ?? [];
  return records.map(toSong);
};

/**
 * Looks up one song by its exact metadata, as a music player reports it.
 * LRCLIB matches the duration to within a couple of seconds, which tells
 * apart a remix or live version with the same name.
 */
export const findSong = async (song: {
  artist: string;
  track: string;
  album?: string;
  durationSec?: number;
}): Promise<Song | null> => {
  const params: Record<string, string> = {
    artist_name: song.artist,
    track_name: song.track,
  };
  if (song.album) params.album_name = song.album;
  if (song.durationSec) params.duration = String(Math.round(song.durationSec));

  const record: LrclibRecord | null = await request("/get", params);
  if (record) return toSong(record);

  // /get is strict about album names; fall back to the best search hit.
  const [best] = await searchSongs(`${song.artist} ${song.track}`);
  return best ?? null;
};
