import { useState } from "react";

import {
  closeEditor,
  renameEditor,
  selectEditorName,
  setActiveEditor,
  useEditorStore,
} from "../../store/editorStore";

import OverflowLabel from "../OverflowLabel/OverflowLabel";

import "./EditorTab.css";

interface EditorTabProps {
  editorId: string;
  isActive: boolean;
  isEditing: boolean;
  canClose: boolean;
  setEditingId: (id: string | null) => void;
}

export function EditorTab({
  editorId,
  isActive,
  isEditing,
  canClose,
  setEditingId,
}: EditorTabProps) {
  const editorName = useEditorStore(selectEditorName(editorId));

  const [draftName, setDraftName] = useState("");

  const startRenaming = () => {
    setDraftName(editorName);
    setEditingId(editorId);
  };

  const finishRenaming = () => {
    const name = draftName.trim();

    if (name) renameEditor(editorId, name);

    setEditingId(null);
  };

  return (
    <div className={`editor-tab ${isActive ? "active" : ""}`}>
      <div className="editor-tab-name">
        <span className="editor-tab-name-measure" aria-hidden="true">
          {isEditing ? draftName || " " : editorName}
        </span>

        {isEditing ? (
          <input
            autoFocus
            aria-label={`Rename ${editorName}`}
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
            onClick={() => setActiveEditor(editorId)}
            onDoubleClick={startRenaming}
          >
            <OverflowLabel text={editorName} />
          </button>
        )}
      </div>

      {canClose && (
        <button
          type="button"
          className="editor-tab-close"
          aria-label={`Close ${editorName}`}
          title="Close editor"
          onClick={() => closeEditor(editorId)}
        >
          ×
        </button>
      )}
    </div>
  );
}
