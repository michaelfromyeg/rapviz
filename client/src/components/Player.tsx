import type { NowPlaying } from "../spotify/player";
import "../styles/Player.css";

interface PlayerProps {
  nowPlaying: NowPlaying;
  progressMs: number;
}

const Player = ({ nowPlaying, progressMs }: PlayerProps) => (
  <div className="now-playing">
    {nowPlaying.albumArtUrl && (
      <img
        className="now-playing__img"
        alt={`${nowPlaying.album} cover`}
        src={nowPlaying.albumArtUrl}
      />
    )}
    <div className="now-playing__name">{nowPlaying.track}</div>
    <div className="now-playing__artist">{nowPlaying.artist}</div>
    <div className="now-playing__status">
      {nowPlaying.isPlaying ? "Playing" : "Paused"}
    </div>
    <div className="progress">
      <div
        className="progress__bar"
        style={{ width: `${(progressMs * 100) / nowPlaying.durationMs}%` }}
      />
    </div>
  </div>
);

export default Player;
