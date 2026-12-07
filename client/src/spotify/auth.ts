import { clientId, redirectUri, scopes } from "../config";

const AUTHORIZE_URL = "https://accounts.spotify.com/authorize";
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const VERIFIER_KEY = "rapviz.spotify.verifier";
const TOKENS_KEY = "rapviz.spotify.tokens";

interface Tokens {
  accessToken: string;
  refreshToken: string;
  /** Epoch ms after which the access token should be refreshed. */
  expiresAt: number;
}

const base64Url = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

/** The S256 code challenge for a PKCE code verifier (RFC 7636). */
export const codeChallenge = async (verifier: string): Promise<string> => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  return base64Url(new Uint8Array(digest));
};

/** Builds the Spotify login URL, remembering the verifier for the redirect back. */
export const buildLoginUrl = async (): Promise<string> => {
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(64)));
  sessionStorage.setItem(VERIFIER_KEY, verifier);

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    scope: scopes.join(" "),
    redirect_uri: redirectUri,
    code_challenge_method: "S256",
    code_challenge: await codeChallenge(verifier),
  });
  return `${AUTHORIZE_URL}?${params}`;
};

const requestTokens = async (body: Record<string, string>): Promise<Tokens> => {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId, ...body }),
  });
  if (!response.ok) {
    throw new Error(`Spotify token request failed (${response.status})`);
  }

  const data = await response.json();
  const tokens: Tokens = {
    accessToken: data.access_token,
    // Spotify may omit the refresh token on refresh; keep the old one then.
    refreshToken: data.refresh_token ?? body.refresh_token,
    // Refresh a minute early so a request never goes out with a stale token.
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
  return tokens;
};

/**
 * Finishes a login if the current URL is Spotify redirecting back with a
 * code. Returns whether it did. Clears the code from the address bar either
 * way, since it can only be used once.
 */
export const completeLogin = async (): Promise<boolean> => {
  const url = new URL(window.location.href);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  if (!code && !error) return false;

  url.searchParams.delete("code");
  url.searchParams.delete("error");
  url.searchParams.delete("state");
  window.history.replaceState(null, "", url.toString());

  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  sessionStorage.removeItem(VERIFIER_KEY);
  if (error || !code || !verifier) {
    throw new Error(
      error === "access_denied"
        ? "Spotify login was cancelled."
        : "Spotify login failed. Try again.",
    );
  }

  await requestTokens({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    code_verifier: verifier,
  });
  return true;
};

/** A valid access token, refreshed if needed; null if not logged in. */
export const getAccessToken = async (): Promise<string | null> => {
  const stored = localStorage.getItem(TOKENS_KEY);
  if (!stored) return null;

  const tokens: Tokens = JSON.parse(stored);
  if (Date.now() < tokens.expiresAt) return tokens.accessToken;

  try {
    const refreshed = await requestTokens({
      grant_type: "refresh_token",
      refresh_token: tokens.refreshToken,
    });
    return refreshed.accessToken;
  } catch {
    logout();
    return null;
  }
};

export const isLoggedIn = (): boolean =>
  localStorage.getItem(TOKENS_KEY) !== null;

export const logout = (): void => {
  localStorage.removeItem(TOKENS_KEY);
};
