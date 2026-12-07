import type { NowPlaying } from "../spotify/player";

interface PlayerProps {
  nowPlaying: NowPlaying;
  progressMs: number;
  /** Whether the lyrics follow along with playback; null while unknown. */
  synced: boolean | null;
}

/** "3:07" for 187000 ms. */
export const formatTime = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

const Player = ({ nowPlaying, progressMs, synced }: PlayerProps) => (
  <div className="now-playing">
    {nowPlaying.albumArtUrl && (
      <img
        className="now-playing__img"
        alt={`${nowPlaying.album} cover`}
        src={nowPlaying.albumArtUrl}
      />
    )}
    <div className="now-playing__details">
      <div className="now-playing__name">{nowPlaying.track}</div>
      <div className="now-playing__artist">{nowPlaying.artist}</div>
      <div className="now-playing__album">{nowPlaying.album}</div>
    </div>
    <div className="progress" aria-hidden="true">
      <div
        className="progress__bar"
        style={{ width: `${(progressMs * 100) / nowPlaying.durationMs}%` }}
      />
    </div>
    <div className="now-playing__times">
      <span>{formatTime(progressMs)}</span>
      <span>{nowPlaying.isPlaying ? "Playing" : "Paused"}</span>
      <span>{formatTime(nowPlaying.durationMs)}</span>
    </div>
    {synced !== null && (
      <span className={synced ? "badge badge--on" : "badge"}>
        {synced ? "Lyrics synced" : "Lyrics not synced"}
      </span>
    )}
    {nowPlaying.url && (
      <a
        className="now-playing__link"
        href={nowPlaying.url}
        target="_blank"
        rel="noreferrer"
      >
        Open in Spotify
      </a>
    )}
  </div>
);

export default Player;
