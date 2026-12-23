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

import { selectActiveEditor, useEditorStore } from "../../store/editorStore";
import { useLayerStore } from "../../store/layerStore";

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
  // Editor data
  const activeEditor = useEditorStore(selectActiveEditor);
  const layers = activeEditor?.layers ?? [];
  const activeLayerId = activeEditor?.activeLayerId ?? null;

  // Store actions
  const moveLayer = useLayerStore((state) => state.moveLayer);
  const renameLayer = useLayerStore((state) => state.renameLayer);
  const deleteLayer = useLayerStore((state) => state.deleteLayer);
  const setActiveLayer = useLayerStore((state) => state.setActiveLayer);
  const mergeLayer = useLayerStore((state) => state.mergeLayer);

  const toggleLayerVisibility = useLayerStore(
    (state) => state.toggleLayerVisibility,
  );

  const toggleLayerLock = useLayerStore((state) => state.toggleLayerLock);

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
