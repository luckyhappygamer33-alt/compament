import { ChevronRight, Layers3 } from "lucide-react";
import { selectActiveEditor, useEditorStore } from "../../store/editorStore";
import "./Breadcrumb.css";

export default function Breadcrumb() {
  const editor = useEditorStore(selectActiveEditor);
  if (!editor) return null;

  const layer = editor.layers.find((item) => item.id === editor.activeLayerId);

  return (
    <nav className="breadcrumb" aria-label="Editor location">
      <span className="breadcrumb-item">
        <span className="breadcrumb-label">Compament</span>
      </span>
      <ChevronRight className="breadcrumb-chevron" size={13} aria-hidden="true" />
      <span className="breadcrumb-item">
        <span className={`breadcrumb-label${layer ? "" : " active"}`}>
          {editor.name}
        </span>
      </span>
      {layer && (
        <>
          <ChevronRight className="breadcrumb-chevron" size={13} aria-hidden="true" />
          <span className="breadcrumb-item">
            <Layers3 size={12} aria-hidden="true" />
            <span className="breadcrumb-label active">{layer.name}</span>
          </span>
        </>
      )}
    </nav>
  );
}
