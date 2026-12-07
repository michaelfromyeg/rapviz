interface WelcomeProps {
  onSpotify: () => void;
  onFreestyle: () => void;
  onSearch: () => void;
  error: string | null;
}

const SOURCES = [
  {
    key: "freestyle",
    title: "Freestyle",
    description: "Write or paste your own bars and watch the rhymes light up.",
  },
  {
    key: "search",
    title: "Search",
    description: "Look up any song's lyrics, or open a .txt or .lrc file.",
  },
  {
    key: "spotify",
    title: "Spotify",
    description: "Follow along, line by line, with whatever you're playing.",
  },
] as const;

const Welcome = ({ onSpotify, onFreestyle, onSearch, error }: WelcomeProps) => {
  const handlers = {
    freestyle: onFreestyle,
    search: onSearch,
    spotify: onSpotify,
  };

  return (
    <main className="welcome">
      <h1 className="welcome__title">See the rhymes in your bars.</h1>
      <p className="welcome__subtitle">
        Rhymes are highlighted by sound, multisyllabic and slant rhymes
        included. Pick a source to start.
      </p>
      {error && (
        <p className="notice notice--error" role="alert">
          {error}
        </p>
      )}
      <div className="sources">
        {SOURCES.map((source) => (
          <button
            key={source.key}
            className="source"
            onClick={handlers[source.key]}
          >
            <span className="source__title">{source.title}</span>
            <span className="source__description">{source.description}</span>
          </button>
        ))}
      </div>
    </main>
  );
};

export default Welcome;
