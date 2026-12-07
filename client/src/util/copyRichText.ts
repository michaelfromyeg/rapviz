import { convertHtmlToRtf } from "./rtf";

/**
 * Copies an element's highlighted lyrics as rich text so the colors survive a
 * paste into Docs or Word. Without the async Clipboard API, downloads an RTF
 * file instead.
 */
export const copyRichText = async (element: HTMLElement): Promise<void> => {
  const html = element.innerHTML;

  if (navigator.clipboard?.write) {
    const item = new ClipboardItem({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": new Blob([element.innerText], { type: "text/plain" }),
    });
    await navigator.clipboard.write([item]);
    return;
  }

  const blob = new Blob([convertHtmlToRtf(html)], { type: "application/rtf" });
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = "lyrics.rtf";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(anchor.href);
};
