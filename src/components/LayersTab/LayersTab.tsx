import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  LayerArrowDown,
  Lock,
  LockOpen,
  Plus,
  Trash2,
} from "lucide-react";

import { useEditorStore } from "../../store/editorStore";
import {
  deleteLayer,
  mergeLayer,
  moveLayer,
  renameLayer,
  selectActiveLayerId,
  selectActiveLayers,
  setActiveLayer,
  toggleLayerLock,
  toggleLayerVisibility,
  useLayerStore,
} from "../../store/layerStore";

import { useSmoothWheelScroll } from "../../hooks/useSmoothWheelScroll";

import TabRow from "../TabRow/TabRow";
import LayerPreview from "./LayerPreview";

import "./LayersTab.css";

export function AddLayerButton() {
  const addLayer = useLayerStore((state) => state.addLayer);

  return (
    <button
      type="button"
      className="add-layer-btn"
      title="Add layer"
      aria-label="Add layer"
      onClick={addLayer}
    >
      <Plus size={14} strokeWidth={2} />
    </button>
  );
}

export default function LayersTab() {
  const layers = useEditorStore(selectActiveLayers);
  const activeLayerId = useEditorStore(selectActiveLayerId);

  const layersScrollRef = useSmoothWheelScroll<HTMLDivElement>("y");

  return (
    <div className="panel-body" ref={layersScrollRef}>
      {layers.map((layer) => (
        <TabRow
          key={layer.id}
          name={layer.name}
          active={layer.id === activeLayerId}
          onSelect={() => setActiveLayer(layer.id)}
          onRename={(name) => renameLayer(layer.id, name)}
          visual={
            <LayerPreview
              layerId={layer.id}
              active={layer.id === activeLayerId}
              locked={layer.locked}
              visible={layer.visible}
            />
          }
          actions={[
            {
              title: "Move up",
              icon: ChevronUp,
              onClick: () => moveLayer(layer.id, "up"),
            },
            {
              title: "Move down",
              icon: ChevronDown,
              onClick: () => moveLayer(layer.id, "down"),
            },
            {
              title: "Merge down",
              icon: LayerArrowDown,
              onClick: () => mergeLayer(layer.id),
            },
            {
              title: layer.visible ? "Hide layer" : "Show layer",
              icon: layer.visible ? Eye : EyeOff,
              onClick: () => toggleLayerVisibility(layer.id),
            },
            {
              title: layer.locked ? "Unlock layer" : "Lock layer",
              icon: layer.locked ? Lock : LockOpen,
              onClick: () => toggleLayerLock(layer.id),
            },
            {
              title: "Delete layer",
              icon: Trash2,
              danger: true,
              onClick: () => deleteLayer(layer.id),
            },
          ]}
        />
      ))}
    </div>
  );
}
