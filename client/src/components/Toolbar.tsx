import type { ReactNode } from "react";

interface ToolbarProps {
  title: string;
  onBack: () => void;
  children?: ReactNode;
}

/** The row at the top of each screen: back, a title, and screen actions. */
const Toolbar = ({ title, onBack, children }: ToolbarProps) => (
  <div className="toolbar">
    <button className="btn btn--ghost" onClick={onBack}>
      Back
    </button>
    <h1 className="toolbar__title">{title}</h1>
    <div className="toolbar__actions">{children}</div>
  </div>
);

export default Toolbar;
