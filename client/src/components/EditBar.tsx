import type { RhymeEditor } from "../rhymes/useRhymeEdits";

interface EditBarProps {
  editor: RhymeEditor;
}

/** Instructions and actions shown above the lyrics while fixing rhymes. */
const EditBar = ({ editor }: EditBarProps) => (
  <div className="edit-bar" role="region" aria-label="Edit rhymes">
    <p className="edit-bar__hint">
      {editor.selected
        ? "Now click words to add them to this rhyme, or click them again to take them out."
        : "Click a word to pick its rhyme."}
    </p>
    <div className="edit-bar__actions">
      <button
        className="btn btn--small"
        onClick={editor.removeHighlight}
        disabled={!editor.selected}
      >
        Remove highlight
      </button>
      <button
        className="btn btn--small"
        onClick={editor.reset}
        disabled={!editor.canReset}
      >
        Reset
      </button>
    </div>
  </div>
);

export default EditBar;

interface EditRhymesButtonProps {
  editor: RhymeEditor;
  disabled?: boolean;
}

export const EditRhymesButton = ({
  editor,
  disabled,
}: EditRhymesButtonProps) => (
  <button
    className="btn"
    aria-pressed={editor.editing}
    onClick={editor.toggleEditing}
    disabled={disabled}
  >
    {editor.editing ? "Done editing" : "Edit rhymes"}
  </button>
);
