const escapeRtf = (text: string): string =>
  text.replace(/[\\{}]/g, (c) => `\\${c}`);

/**
 * Converts rendered lyrics (see RhymedLyrics: a `.output-line` per line, a
 * `.word` span per word) to RTF, keeping each word's highlight color.
 */
export const convertHtmlToRtf = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const colorIndex = new Map<string, number>();
  let colorTable = "";
  let body = "";

  for (const line of doc.querySelectorAll(".output-line")) {
    const words = [...line.querySelectorAll<HTMLSpanElement>(".word")].map(
      (span) => {
        const text = escapeRtf(span.textContent ?? "");
        const rgb = span.style.backgroundColor.match(/\d+/g);
        if (!rgb) return text;

        const key = rgb.join(",");
        if (!colorIndex.has(key)) {
          const [r, g, b] = rgb;
          colorTable += `\\red${r}\\green${g}\\blue${b};`;
          colorIndex.set(key, colorIndex.size + 1);
        }
        return `{\\highlight${colorIndex.get(key)} ${text}}`;
      },
    );
    body += `${words.join(" ")}\\par\n`;
  }

  return `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}{\\colortbl ;${colorTable}}\\f0\\fs22 ${body}}`;
};
