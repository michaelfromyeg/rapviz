export interface TimedLine {
  startMs: number;
  text: string;
}

const TIMESTAMP = /\[(\d+):(\d+(?:\.\d+)?)\]/g;

/**
 * Parses LRC lyrics into timed lines, sorted by time. Metadata tags like
 * "[ar: ...]" are skipped; a line with several timestamps (a repeated chorus)
 * appears once per timestamp.
 */
export const parseLrc = (lrc: string): TimedLine[] => {
  const lines: TimedLine[] = [];

  for (const raw of lrc.split("\n")) {
    const stamps = [...raw.matchAll(TIMESTAMP)];
    if (stamps.length === 0) continue;

    const text = raw.replace(TIMESTAMP, "").trim();
    for (const [, minutes, seconds] of stamps) {
      lines.push({
        startMs: Math.round((Number(minutes) * 60 + Number(seconds)) * 1000),
        text,
      });
    }
  }

  return lines.sort((a, b) => a.startMs - b.startMs);
};

/** Index of the line being sung at `ms`, or -1 before the first line. */
export const activeLineAt = (lines: TimedLine[], ms: number): number => {
  let active = -1;
  for (let i = 0; i < lines.length && lines[i].startMs <= ms; i++) {
    active = i;
  }
  return active;
};
