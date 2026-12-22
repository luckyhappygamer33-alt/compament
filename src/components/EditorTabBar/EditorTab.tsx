import { useState } from "react";

import { useEditorStore } from "../../store/editorStore";

import type { Editor } from "../../types/schema";
import OverflowLabel from "../OverflowLabel/OverflowLabel";

import "./EditorTab.css";

interface EditorTabProps {
  editor: Editor;
  isActive: boolean;
  isEditing: boolean;
  canClose: boolean;
  setEditingId: (id: string | null) => void;
}

export function EditorTab({
  editor,
  isActive,
  isEditing,
  canClose,
  setEditingId,
}: EditorTabProps) {
  const renameEditor = useEditorStore((state) => state.renameEditor);
  const closeEditor = useEditorStore((state) => state.closeEditor);
  const setActiveEditor = useEditorStore((state) => state.setActiveEditor);

  const [draftName, setDraftName] = useState("");

  const startRenaming = () => {
    setDraftName(editor.name);
    setEditingId(editor.id);
  };

  const finishRenaming = () => {
    const name = draftName.trim();

    if (name) renameEditor(editor.id, name);

    setEditingId(null);
  };

  return (
    <div className={`editor-tab ${isActive ? "active" : ""}`}>
      <div className="editor-tab-name">
        <span className="editor-tab-name-measure" aria-hidden="true">
          {isEditing ? draftName || " " : editor.name}
        </span>

        {isEditing ? (
          <input
            autoFocus
            aria-label={`Rename ${editor.name}`}
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            onBlur={finishRenaming}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") setEditingId(null);
            }}
          />
        ) : (
          <button
            type="button"
            aria-pressed={isActive}
            onClick={() => setActiveEditor(editor.id)}
            onDoubleClick={startRenaming}
          >
            <OverflowLabel text={editor.name} />
          </button>
        )}
      </div>

      {canClose && (
        <button
          type="button"
          className="editor-tab-close"
          aria-label={`Close ${editor.name}`}
          title="Close editor"
          onClick={() => closeEditor(editor.id)}
        >
          ×
        </button>
      )}
    </div>
  );
}
