import { useState } from "react";

import { selectActiveEditor, useEditorStore } from "../../store/editorStore";

import { useSmoothWheelScroll } from "../../hooks/useSmoothWheelScroll";

import { EditorTab } from "./EditorTab";

import "./EditorTabBar.css";

export function EditorTabBar() {
  const editors = useEditorStore((state) => state.editors);
  const activeEditorId = useEditorStore((state) => state.activeEditorId);

  const activeEditor = useEditorStore(selectActiveEditor);

  const createEditor = useEditorStore((state) => state.createEditor);
  const setActiveEditor = useEditorStore((state) => state.setActiveEditor);

  const [editingId, setEditingId] = useState<string | null>(null);

  const tabsScrollRef = useSmoothWheelScroll<HTMLDivElement>(
    "x",
    Boolean(activeEditor),
  );

  if (!activeEditor) return null;

  const editorCount = Object.keys(editors).length;

  const handleCreateEditor = () => {
    const { width, height } = activeEditor.artboardSize;

    const id = createEditor(`Editor ${editorCount + 1}`, width, height);

    setActiveEditor(id);
  };

  return (
    <div className="editor-tabs" ref={tabsScrollRef}>
      {Object.values(editors).map((editor) => (
        <EditorTab
          key={editor.id}
          editor={editor}
          isActive={editor.id === activeEditorId}
          isEditing={editor.id === editingId}
          canClose={editorCount > 1}
          setEditingId={setEditingId}
        />
      ))}

      <button type="button" onClick={handleCreateEditor}>
        + New Editor
      </button>
    </div>
  );
}
