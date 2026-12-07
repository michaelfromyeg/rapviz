import { useEffect, useState, type RefObject } from "react";

import { copyRichText } from "../util/copyRichText";

interface CopyButtonProps {
  target: RefObject<HTMLElement | null>;
  disabled?: boolean;
}

/** Copies highlighted lyrics as rich text, confirming briefly on the button. */
const CopyButton = ({ target, disabled }: CopyButtonProps) => {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 1500);
    return () => clearTimeout(timer);
  }, [status]);

  const handleCopy = async () => {
    if (!target.current) return;
    try {
      await copyRichText(target.current);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <button className="btn" onClick={handleCopy} disabled={disabled}>
      {status === "copied"
        ? "Copied!"
        : status === "failed"
          ? "Couldn't copy"
          : "Copy"}
    </button>
  );
};

export default CopyButton;
