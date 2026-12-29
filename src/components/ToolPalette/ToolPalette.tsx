import {
  Circle,
  MousePointer2,
  Paintbrush,
  ScanLine,
  Square,
} from "lucide-react";

import {
  selectActiveTool,
  setActiveTool,
  useEditorStore,
} from "../../store/editorStore";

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
  const activeTool = useEditorStore(selectActiveTool);

  if (activeTool === null) return null;

  return (
    <div className="tool-palette" role="toolbar" aria-label="Canvas tools">
      {tools.map(({ id, label, Icon }, index) => (
        <button
          key={id}
          type="button"
          className={`tool-palette-button${activeTool === id ? " active" : ""}${index === 2 ? " tool-palette-group-start" : ""}`}
          title={label}
          aria-label={label}
          aria-pressed={activeTool === id}
          onClick={() => setActiveTool(id)}
        >
          <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
