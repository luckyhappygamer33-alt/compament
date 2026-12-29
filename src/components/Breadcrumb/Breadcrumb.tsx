import { Layers3 } from "lucide-react";

import {
  selectActiveEditorName,
  useEditorStore,
} from "../../store/editorStore";
import { selectActiveLayerName } from "../../store/layerStore";

import "./Breadcrumb.css";

export default function Breadcrumb() {
  const editorName = useEditorStore(selectActiveEditorName);
  const layerName = useEditorStore(selectActiveLayerName);

  return (
    <nav className="breadcrumb" aria-label="Editor location">
      <span className="breadcrumb-item">
        <span className="breadcrumb-label">Compament</span>
      </span>
      <span className="breadcrumb-item">
        <span
          className={`breadcrumb-label${layerName === null ? "" : " active"}`}
        >
          {editorName}
        </span>
      </span>
      {layerName !== null && (
        <>
          <span className="breadcrumb-item">
            <Layers3 size={12} aria-hidden="true" />
            <span className="breadcrumb-label active">{layerName}</span>
          </span>
        </>
      )}
    </nav>
  );
}
