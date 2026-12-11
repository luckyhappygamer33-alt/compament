import { useState } from "react";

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

import { useSmoothWheelScroll } from "../../hooks/useSmoothWheelScroll";

import OverflowLabel from "../OverflowLabel/OverflowLabel";

import "./LayersPanel.css";

export default function LayersPanel() {
  //editor data
  const activeEditor = useEditorStore(selectActiveEditor);
  const layers = activeEditor?.layers ?? [];
  const activeLayerId = activeEditor?.activeLayerId ?? null;

  //store actions
  const addLayer = useEditorStore((state) => state.addLayer);
  const moveLayer = useEditorStore((state) => state.moveLayer);
  const renameLayer = useEditorStore((state) => state.renameLayer);
  const deleteLayer = useEditorStore((state) => state.deleteLayer);
  const setActiveLayer = useEditorStore((state) => state.setActiveLayer);
  const mergeLayer = useEditorStore((state) => state.mergeLayer);
  const toggleLayerVisibility = useEditorStore(
    (state) => state.toggleLayerVisibility,
  );
  const toggleLayerLock = useEditorStore((state) => state.toggleLayerLock);

  const layersScrollRef = useSmoothWheelScroll<HTMLDivElement>("y");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");

  const startRenaming = (id: string, name: string) => {
    setEditingId(id);
    setDraftName(name);
  };

  const finishRenaming = (id: string) => {
    const name = draftName.trim();

    if (name) renameLayer(id, name);

    setEditingId(null);
  };

  return (
    <div className="floating-panel layers-panel">
      <div className="panel-header">
        <span>Layers</span>
        <button className="add-layer-btn" title="Add layer" onClick={addLayer}>
          <Plus size={14} strokeWidth={2} />
        </button>
      </div>
      <div className="panel-body" ref={layersScrollRef}>
        {layers.map((layer) => (
          <div
            key={layer.id}
            data-locked={layer.locked}
            data-visible={layer.visible}
            className={["layer-row", layer.id === activeLayerId ? "active" : ""]
              .filter(Boolean)
              .join(" ")}
            onClick={() => setActiveLayer(layer.id)}
          >
            <div className="layer-preview" />

            <div className="layer-info">
              {editingId === layer.id ? (
                <input
                  autoFocus
                  className="layer-name-input"
                  aria-label={`Rename ${layer.name}`}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => e.stopPropagation}
                  onBlur={() => finishRenaming(layer.id)}
                  onKeyDown={(e) => {
                    e.stopPropagation();

                    if (e.key === "Enter") {
                      e.currentTarget.blur();
                    }

                    if (e.key === "Escape") {
                      setEditingId(null);
                    }
                  }}
                />
              ) : (
                <span
                  className="layer-name"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    startRenaming(layer.id, layer.name);
                  }}
                >
                  <OverflowLabel text={layer.name} className="layer-name" />
                </span>
              )}

              <div className="layer-btn-group">
                <button
                  title="Move up"
                  onClick={(e) => {
                    moveLayer(layer.id, "up");
                    e.stopPropagation();
                  }}
                >
                  <ChevronUp size={13} strokeWidth={2} />
                </button>
                <button
                  title="Move down"
                  onClick={(e) => {
                    moveLayer(layer.id, "down");
                    e.stopPropagation();
                  }}
                >
                  <ChevronDown size={13} strokeWidth={2} />
                </button>
                <button
                  title="Merge down"
                  onClick={(e) => {
                    mergeLayer(layer.id);
                    e.stopPropagation();
                  }}
                >
                  <LayerArrowDown size={13} strokeWidth={2} />
                </button>
                <button
                  title={layer.visible ? "Hide layer" : "Show layer"}
                  onClick={(e) => {
                    toggleLayerVisibility(layer.id);
                    e.stopPropagation();
                  }}
                >
                  {layer.visible ? (
                    <Eye size={13} strokeWidth={2} />
                  ) : (
                    <EyeOff size={13} strokeWidth={2} />
                  )}
                </button>
                <button
                  title={layer.locked ? "Unlock layer" : "Lock layer"}
                  onClick={(e) => {
                    toggleLayerLock(layer.id);
                    e.stopPropagation();
                  }}
                >
                  {layer.locked ? (
                    <Lock size={13} strokeWidth={2} />
                  ) : (
                    <LockOpen size={13} strokeWidth={2} />
                  )}
                </button>
                <button
                  className="btn-delete"
                  title="Delete layer"
                  onClick={(e) => {
                    deleteLayer(layer.id);
                    e.stopPropagation();
                  }}
                >
                  <Trash2 size={13} strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
