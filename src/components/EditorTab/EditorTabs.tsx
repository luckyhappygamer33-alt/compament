import { useState } from "react";

import { selectActiveEditor, useEditorStore } from "../../store/editorStore";

import { useSmoothWheelScroll } from "../../hooks/useSmoothWheelScroll";

import OverflowLabel from "../OverflowLabel/OverflowLabel";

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

  const tabsScrollRef = useSmoothWheelScroll<HTMLDivElement>(
    "x",
    Boolean(activeEditor),
  );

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
    <div className="editor-tabs" ref={tabsScrollRef}>
      {Object.values(editors).map((editor) => (
        <div
          key={editor.id}
          className={`editor-tab ${editor.id === activeEditorId ? "active" : ""}`}
        >
          <div className="editor-tab-name">
            <span className="editor-tab-name-measure" aria-hidden="true">
              {editingId === editor.id ? draftName || " " : editor.name}
            </span>

            {editingId === editor.id ? (
              <input
                autoFocus
                aria-label={`Rename ${editor.name}`}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onFocus={(e) => e.currentTarget.select()}
                onBlur={() => finishRenaming(editor.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                  if (e.key === "Escape") setEditingId(null);
                }}
              />
            ) : (
              <button
                type="button"
                aria-pressed={editor.id === activeEditorId}
                onClick={() => setActiveEditor(editor.id)}
                onDoubleClick={() => startRenaming(editor.id, editor.name)}
              >
                <OverflowLabel text={editor.name} />
              </button>
            )}
          </div>

          {Object.keys(editors).length > 1 && (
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
      ))}

      <button type="button" onClick={handleCreateEditor}>
        + New Editor
      </button>
    </div>
  );
}
