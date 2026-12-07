import { useEffect, useState } from "react";

import Footer from "./components/Footer";
import Header from "./components/Header";
import PoetryVisualizer from "./components/PoetryVisualizer";
import SearchVisualizer from "./components/SearchVisualizer";
import SpotifyVisualizer from "./components/SpotifyVisualizer";
import Welcome from "./components/Welcome";
import { buildLoginUrl, completeLogin, isLoggedIn } from "./spotify/auth";

import "@fontsource-variable/sen";
import "./styles/global.css";

export type Mode = "welcome" | "freestyle" | "search" | "spotify";

const App = () => {
  const [mode, setMode] = useState<Mode>("welcome");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Spotify sends the user back here with ?code=... after they log in.
  useEffect(() => {
    completeLogin()
      .then((loggedIn) => loggedIn && setMode("spotify"))
      .catch((error: Error) => setLoginError(error.message));
  }, []);

  const handleSpotify = async () => {
    if (isLoggedIn()) {
      setMode("spotify");
    } else if (!window.isSecureContext) {
      // PKCE hashing needs crypto.subtle, which browsers only offer over HTTPS
      // or on localhost.
      setLoginError(
        "Spotify login needs HTTPS (or 127.0.0.1 when developing).",
      );
    } else {
      window.location.assign(await buildLoginUrl());
    }
  };

  const goBack = () => setMode("welcome");

  return (
    <div className="app">
      <Header onHome={goBack} />
      {mode === "welcome" && (
        <Welcome
          onSpotify={handleSpotify}
          onFreestyle={() => setMode("freestyle")}
          onSearch={() => setMode("search")}
          error={loginError}
        />
      )}
      {mode === "freestyle" && <PoetryVisualizer onBack={goBack} />}
      {mode === "search" && <SearchVisualizer onBack={goBack} />}
      {mode === "spotify" && <SpotifyVisualizer onBack={goBack} />}
      <Footer />
    </div>
  );
};

export default App;
