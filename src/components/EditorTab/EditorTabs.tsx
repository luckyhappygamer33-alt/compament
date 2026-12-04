import { useState } from "react";

import { selectActiveEditor, useEditorStore } from "../../store/editorStore";
import "./EditorTabs.css";

export function EditorTabs() {
  const editors = useEditorStore((state) => state.editors);
  const activeEditorId = useEditorStore((state) => state.activeEditorId);

  const activeEditor = useEditorStore(selectActiveEditor);

  const createEditor = useEditorStore((state) => state.createEditor);
  const renameEditor = useEditorStore((state) => state.renameEditor);
  const closeEditor = useEditorStore((state) => state.closeEditor);
  const setActiveEditor = useEditorStore((state) => state.setActiveEditor);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");

  if (!activeEditor) return null;

  const handleCreateEditor = () => {
    const { width, height } = activeEditor.artboardSize;

    const id = createEditor(
      `Editor ${Object.keys(editors).length + 1}`,
      width,
      height,
    );

    setActiveEditor(id);
  };

  const startRenaming = (id: string, name: string) => {
    setEditingId(id);
    setDraftName(name);
  };

  const finishRenaming = (id: string) => {
    const name = draftName.trim();

    if (name) renameEditor(id, name);

    setEditingId(null);
  };

  return (
    <div className="editor-tabs">
      {Object.values(editors).map((editor) => (
        <div className="editor-tab" key={editor.id}>
          {editingId === editor.id ? (
            <input
              key={editor.id}
              autoFocus
              aria-label={`Rename ${editor.name}`}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={() => finishRenaming(editor.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.currentTarget.blur();
                }

                if (e.key === "Escape") {
                  setEditingId(null);
                }
              }}
            />
          ) : (
            <button
              key={editor.id}
              type="button"
              aria-pressed={editor.id === activeEditorId}
              onClick={() => setActiveEditor(editor.id)}
              onDoubleClick={() => startRenaming(editor.id, editor.name)}
            >
              {editor.name}
            </button>
          )}
          {Object.keys(editors).length > 1 && (
            <button
              type="button"
              className="editor-tab-close"
              aria-label={`Close ${editor.name}`}
              title="Close button"
              onClick={() => closeEditor(editor.id)}
            >
              ×
            </button>
          )}
        </div>
      ))}

      <button type="button" onClick={handleCreateEditor}>
        + New Editor
      </button>
    </div>
  );
}
