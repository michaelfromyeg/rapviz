interface WelcomeProps {
  onSpotify: () => void;
  onFreestyle: () => void;
  onSearch: () => void;
  error: string | null;
}

const Welcome = ({ onSpotify, onFreestyle, onSearch, error }: WelcomeProps) => (
  <div className="welcome">
    <h3>Select your source...</h3>
    {error && (
      <p className="message" role="alert">
        {error}
      </p>
    )}
    <button className="btn" onClick={onSpotify}>
      SPOTIFY
    </button>
    <button className="btn" onClick={onFreestyle}>
      FREESTYLE
    </button>
    <button className="btn" onClick={onSearch}>
      SEARCH
    </button>
  </div>
);

export default Welcome;
