import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import useReveal, { WORD_INTERVAL_MS } from "./useReveal";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test("shows everything until playback starts", () => {
  const { result } = renderHook(() => useReveal(5));

  expect(result.current.revealed).toBeNull();
});

test("reveals one more word each interval while playing", () => {
  const { result } = renderHook(() => useReveal(5));

  act(() => result.current.play());
  act(() => vi.advanceTimersByTime(WORD_INTERVAL_MS * 3));

  expect(result.current.revealed).toBe(3);
});

test("stops playing once every word is revealed", () => {
  const { result } = renderHook(() => useReveal(2));

  act(() => result.current.play());
  act(() => vi.advanceTimersByTime(WORD_INTERVAL_MS * 10));

  expect(result.current).toMatchObject({ revealed: 2, playing: false });
});

test("pausing holds the reveal where it is", () => {
  const { result } = renderHook(() => useReveal(5));

  act(() => result.current.play());
  act(() => vi.advanceTimersByTime(WORD_INTERVAL_MS * 2));
  act(() => result.current.pause());
  act(() => vi.advanceTimersByTime(WORD_INTERVAL_MS * 2));

  expect(result.current.revealed).toBe(2);
});

test("playing again after the end starts over", () => {
  const { result } = renderHook(() => useReveal(2));

  act(() => result.current.play());
  act(() => vi.advanceTimersByTime(WORD_INTERVAL_MS * 5));
  act(() => result.current.play());

  expect(result.current.revealed).toBe(0);
});

test("stopping goes back to showing everything", () => {
  const { result } = renderHook(() => useReveal(5));

  act(() => result.current.play());
  act(() => vi.advanceTimersByTime(WORD_INTERVAL_MS));
  act(() => result.current.stop());

  expect(result.current).toMatchObject({ revealed: null, playing: false });
});
