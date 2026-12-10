import {
  Circle,
  MousePointer2,
  Paintbrush,
  ScanLine,
  Square,
} from "lucide-react";

import { selectActiveEditor, useEditorStore } from "../../store/editorStore";

import "./ToolPalette.css";

// Only tools that already have canvas interactions are shown here.
const tools = [
  { id: "select", label: "Select", Icon: MousePointer2 },
  { id: "rectangleSelect", label: "Area select", Icon: ScanLine },
  { id: "rectangle", label: "Rectangle", Icon: Square },
  { id: "ellipse", label: "Ellipse", Icon: Circle },
  { id: "brush", label: "Brush", Icon: Paintbrush },
] as const;

export default function ToolPalette() {
  const activeEditor = useEditorStore(selectActiveEditor);
  const setActiveTool = useEditorStore((state) => state.setActiveTool);

  if (!activeEditor) return null;

  return (
    <div className="tool-palette" role="toolbar" aria-label="Canvas tools">
      {tools.map(({ id, label, Icon }, index) => (
        <button
          key={id}
          type="button"
          className={`tool-palette-button${activeEditor.activeTool === id ? " active" : ""}${index === 2 ? " tool-palette-group-start" : ""}`}
          title={label}
          aria-label={label}
          aria-pressed={activeEditor.activeTool === id}
          onClick={() => setActiveTool(id)}
        >
          <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
