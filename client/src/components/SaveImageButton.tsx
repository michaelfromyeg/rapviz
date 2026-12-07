import { useEffect, useState } from "react";

import { renderLyricsImage } from "../export/renderImage";
import type { RhymedLine } from "../rhymes/analyze";

interface SaveImageButtonProps {
  lines: RhymedLine[];
  title: string;
  colors?: Map<string, string>;
  disabled?: boolean;
}

const fileName = (title: string) =>
  `${
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "rapviz"
  }.png`;

/**
 * Exports the highlighted lyrics as an image: through the share sheet where
 * the browser can share files (phones), as a download everywhere else.
 */
const SaveImageButton = ({
  lines,
  title,
  colors,
  disabled,
}: SaveImageButtonProps) => {
  const [status, setStatus] = useState<"idle" | "working" | "failed">("idle");

  useEffect(() => {
    if (status !== "failed") return;
    const timer = setTimeout(() => setStatus("idle"), 1500);
    return () => clearTimeout(timer);
  }, [status]);

  const handleSave = async () => {
    setStatus("working");
    try {
      const blob = await renderLyricsImage(lines, title, colors);
      const file = new File([blob], fileName(title), { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title });
      } else {
        const anchor = document.createElement("a");
        anchor.href = URL.createObjectURL(file);
        anchor.download = file.name;
        anchor.click();
        URL.revokeObjectURL(anchor.href);
      }
      setStatus("idle");
    } catch (error) {
      // Closing the share sheet isn't a failure.
      const cancelled =
        error instanceof DOMException && error.name === "AbortError";
      setStatus(cancelled ? "idle" : "failed");
    }
  };

  return (
    <button
      className="btn"
      onClick={handleSave}
      disabled={disabled || status === "working"}
    >
      {status === "working"
        ? "Saving..."
        : status === "failed"
          ? "Couldn't save"
          : "Save image"}
    </button>
  );
};

export default SaveImageButton;
