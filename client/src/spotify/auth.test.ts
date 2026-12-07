import { afterEach, beforeEach, expect, test, vi } from "vitest";

import {
  buildLoginUrl,
  codeChallenge,
  completeLogin,
  getAccessToken,
  isLoggedIn,
} from "./auth";

const TOKENS_KEY = "rapviz.spotify.tokens";
const VERIFIER_KEY = "rapviz.spotify.verifier";

const tokenResponse = (body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status: 200 });

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("codeChallenge matches the RFC 7636 example", async () => {
  expect(
    await codeChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"),
  ).toBe("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
});

test("the login URL asks for a code with an S256 challenge of the stored verifier", async () => {
  const url = new URL(await buildLoginUrl());

  expect(url.origin + url.pathname).toBe(
    "https://accounts.spotify.com/authorize",
  );
  expect(url.searchParams.get("response_type")).toBe("code");
  expect(url.searchParams.get("code_challenge_method")).toBe("S256");
  expect(url.searchParams.get("code_challenge")).toBe(
    await codeChallenge(sessionStorage.getItem(VERIFIER_KEY)!),
  );
});

test("completeLogin does nothing without a code in the URL", async () => {
  expect(await completeLogin()).toBe(false);
});

test("completeLogin trades the code and verifier for tokens", async () => {
  sessionStorage.setItem(VERIFIER_KEY, "my-verifier");
  window.history.replaceState(null, "", "/?code=my-code");
  const fetchMock = vi.fn().mockResolvedValue(
    tokenResponse({
      access_token: "access-1",
      refresh_token: "refresh-1",
      expires_in: 3600,
    }),
  );
  vi.stubGlobal("fetch", fetchMock);

  await completeLogin();

  const body = new URLSearchParams(fetchMock.mock.calls[0][1].body);
  expect(Object.fromEntries(body)).toEqual({
    client_id: "9f19d3f83c3a493cadd7f4cf1ab8661d",
    grant_type: "authorization_code",
    code: "my-code",
    redirect_uri: "http://127.0.0.1:3000/",
    code_verifier: "my-verifier",
  });
});

test("completeLogin removes the single-use code from the address bar", async () => {
  sessionStorage.setItem(VERIFIER_KEY, "my-verifier");
  window.history.replaceState(null, "", "/?code=my-code");
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      tokenResponse({
        access_token: "a",
        refresh_token: "r",
        expires_in: 3600,
      }),
    ),
  );

  await completeLogin();

  expect(window.location.search).toBe("");
});

test("completeLogin explains a cancelled login", async () => {
  window.history.replaceState(null, "", "/?error=access_denied");

  await expect(completeLogin()).rejects.toThrow("Spotify login was cancelled.");
});

test("getAccessToken returns null when logged out", async () => {
  expect(await getAccessToken()).toBeNull();
});

test("getAccessToken returns a stored token that hasn't expired", async () => {
  localStorage.setItem(
    TOKENS_KEY,
    JSON.stringify({
      accessToken: "fresh",
      refreshToken: "r",
      expiresAt: Date.now() + 60_000,
    }),
  );

  expect(await getAccessToken()).toBe("fresh");
});

test("getAccessToken refreshes an expired token, keeping the old refresh token", async () => {
  localStorage.setItem(
    TOKENS_KEY,
    JSON.stringify({
      accessToken: "stale",
      refreshToken: "refresh-1",
      expiresAt: Date.now() - 1,
    }),
  );
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        tokenResponse({ access_token: "renewed", expires_in: 3600 }),
      ),
  );

  expect(await getAccessToken()).toBe("renewed");
  expect(JSON.parse(localStorage.getItem(TOKENS_KEY)!).refreshToken).toBe(
    "refresh-1",
  );
});

test("a refresh Spotify rejects logs the user out", async () => {
  localStorage.setItem(
    TOKENS_KEY,
    JSON.stringify({
      accessToken: "stale",
      refreshToken: "revoked",
      expiresAt: Date.now() - 1,
    }),
  );
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response("", { status: 400 })),
  );

  await getAccessToken();

  expect(isLoggedIn()).toBe(false);
});
