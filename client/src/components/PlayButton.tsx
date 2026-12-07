interface PlayButtonProps {
  playing: boolean;
  onPlay: () => void;
  onPause: () => void;
  disabled?: boolean;
}

const PlayButton = ({
  playing,
  onPlay,
  onPause,
  disabled,
}: PlayButtonProps) => (
  <button
    className="btn btn--primary"
    onClick={playing ? onPause : onPlay}
    disabled={disabled}
  >
    {playing ? "Pause" : "Play"}
  </button>
);

export default PlayButton;
