import { useCallback, useMemo, useState } from "react";

import type { RhymedLine } from "./analyze";
import { assignColors } from "./colors";
import {
  applyEdits,
  editKey,
  paint,
  resetEdits,
  type RhymeEdits,
  type WordRef,
} from "./edits";

/**
 * Edits store rhyme keys, so they only make sense to the analyzer that made
 * them. Bump the version whenever keys change shape; older edits are dropped.
 */
export const STORAGE_KEY = "rapviz.rhymeEdits.v2";
const OLD_STORAGE_KEYS = ["rapviz.rhymeEdits"];

const loadEdits = (): RhymeEdits => {
  OLD_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const newKey = () =>
  `custom:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * The user's corrections to the detected rhymes, kept in this browser.
 * While editing, the first click picks a word and later clicks add words to
 * (or take them out of) its rhyme.
 */
const useRhymeEdits = (analyzed: RhymedLine[]) => {
  const [edits, setEditsState] = useState<RhymeEdits>(loadEdits);
  const [editing, setEditing] = useState(false);
  // A pick only counts for the lyrics it was made on, so typing clears it.
  const [pick, setPick] = useState<{ on: RhymedLine[]; word: WordRef } | null>(
    null,
  );

  const lines = useMemo(() => applyEdits(analyzed, edits), [analyzed, edits]);
  const colors = useMemo(
    () => assignColors(analyzed, lines),
    [analyzed, lines],
  );
  const selected = pick?.on === analyzed ? pick.word : null;

  const setEdits = useCallback((next: RhymeEdits) => {
    setEditsState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const clickWord = (word: WordRef) => {
    if (!selected) {
      setPick({ on: analyzed, word });
    } else if (selected.line === word.line && selected.word === word.word) {
      setPick(null);
    } else {
      setEdits(paint(lines, edits, selected, word, newKey));
    }
  };

  const removeHighlight = () => {
    if (!selected) return;
    setEdits({
      ...edits,
      [editKey(lines[selected.line], selected.word)]: null,
    });
    setPick(null);
  };

  const reset = () => {
    setEdits(resetEdits(analyzed, edits));
    setPick(null);
  };

  const toggleEditing = () => {
    setEditing((value) => !value);
    setPick(null);
  };

  const canReset =
    Object.keys(resetEdits(analyzed, edits)).length !==
    Object.keys(edits).length;

  return {
    lines,
    colors,
    editing,
    toggleEditing,
    selected,
    clickWord,
    removeHighlight,
    reset,
    canReset,
  };
};

export type RhymeEditor = ReturnType<typeof useRhymeEdits>;

export default useRhymeEdits;
