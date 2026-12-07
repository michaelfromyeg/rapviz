export interface NowPlaying {
  id: string;
  track: string;
  artist: string;
  album: string;
  albumArtUrl: string | null;
  durationMs: number;
  progressMs: number;
  isPlaying: boolean;
  /** The track's page on open.spotify.com. */
  url: string | null;
}

interface SpotifyTrack {
  id: string;
  name: string;
  duration_ms: number;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  external_urls?: { spotify?: string };
}

/**
 * What the user is playing on Spotify, or null if nothing is (or it's a
 * podcast or ad, which have no lyrics).
 */
export const getNowPlaying = async (
  accessToken: string,
): Promise<NowPlaying | null> => {
  const response = await fetch(
    "https://api.spotify.com/v1/me/player/currently-playing",
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  if (response.status === 204) return null;
  if (!response.ok) {
    throw new Error(`Spotify request failed (${response.status})`);
  }

  const data = await response.json();
  const track: SpotifyTrack | null = data.item;
  if (!track || data.currently_playing_type !== "track") return null;

  return {
    id: track.id,
    track: track.name,
    artist: track.artists.map((artist) => artist.name).join(", "),
    album: track.album.name,
    albumArtUrl: track.album.images[0]?.url ?? null,
    durationMs: track.duration_ms,
    progressMs: data.progress_ms ?? 0,
    isPlaying: data.is_playing,
    url: track.external_urls?.spotify ?? null,
  };
};

/** The logged-in user's display name, or null if they haven't set one. */
export const getDisplayName = async (
  accessToken: string,
): Promise<string | null> => {
  const response = await fetch("https://api.spotify.com/v1/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) {
    throw new Error(`Spotify request failed (${response.status})`);
  }
  const data = await response.json();
  return data.display_name || null;
};
