import { useState } from "react";

import { useShallow } from "zustand/react/shallow";

import {
  createEditor,
  getActiveEditor,
  selectActiveEditorId,
  selectEditorIds,
  selectHasProject,
  setActiveEditor,
  useEditorStore,
} from "../../store/editorStore";

import { useSmoothWheelScroll } from "../../hooks/useSmoothWheelScroll";

import { EditorTab } from "./EditorTab";

import "./EditorTabBar.css";

export function EditorTabBar() {
  const editorIds = useEditorStore(useShallow(selectEditorIds));
  const activeEditorId = useEditorStore(selectActiveEditorId);
  const hasProject = useEditorStore(selectHasProject);

  //derived data
  const editorCount = editorIds.length;

  const [editingId, setEditingId] = useState<string | null>(null);

  const tabsScrollRef = useSmoothWheelScroll<HTMLDivElement>("x", hasProject);

  if (!hasProject) return null;

  const handleCreateEditor = () => {
    const editor = getActiveEditor();
    if (!editor) return;

    const { width, height } = editor.artboardSize;

    const id = createEditor(`Editor ${editorCount + 1}`, width, height);

    setActiveEditor(id);
  };

  return (
    <div className="editor-tabs" ref={tabsScrollRef}>
      {editorIds.map((id) => (
        <EditorTab
          key={id}
          editorId={id}
          isActive={id === activeEditorId}
          isEditing={id === editingId}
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
