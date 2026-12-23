import { useEffect, useRef } from "react";

import {
  getActiveEditor,
  selectActiveEditor,
  useEditorStore,
} from "../../store/editorStore";

import { bufferRegistry } from "../CanvasArea/BufferRegistry";
import { elementRenderer } from "../CanvasArea/Render/ElementRenderer";
import { LayerRenderer } from "../CanvasArea/Render/LayerRenderer";

import "./LayerPreview.css";

interface LayerPreviewProps {
  layerId: string;
  active: boolean;
  locked: boolean;
  visible: boolean;
}

export default function LayerPreview({
  layerId,
  active,
  locked,
  visible,
}: LayerPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const layerRenderer = new LayerRenderer(elementRenderer);

    let rafId: number | null = null;

    const removeEditorStoreListener = useEditorStore.subscribe(
      (state, previousState) => {
        const editor = selectActiveEditor(state);
        const previousEditor = selectActiveEditor(previousState);

        const layer = editor?.layers.find((layer) => layer.id === layerId);
        const previousLayer = previousEditor?.layers.find(
          (layer) => layer.id === layerId,
        );

        if (
          layer?.elements !== previousLayer?.elements ||
          editor?.artboardSize !== previousEditor?.artboardSize ||
          editor?.id !== previousEditor?.id
        ) {
          requestFrame();
        }
      },
    );

    const removeBufferListener = bufferRegistry.addChangeListener(
      (changedLayerId) => {
        if (changedLayerId === layerId) {
          requestFrame();
        }
      },
    );

    const removeImageListener = elementRenderer.addChangeListener(requestFrame);

    function drawFrame() {
      if (!canvas || !ctx) return;

      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const editor = getActiveEditor();
      if (!editor) return;

      const layer = editor.layers.find((layer) => layer.id === layerId);
      if (!layer) return;

      const { width, height } = editor.artboardSize;
      if (width <= 0 || height <= 0) return;

      const zoom = Math.min(canvas.width / width, canvas.height / height);

      const panX = (canvas.width - width * zoom) / 2;
      const panY = (canvas.height - height * zoom) / 2;

      ctx.save();

      try {
        ctx.translate(panX, panY);
        ctx.scale(zoom, zoom);

        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.clip();

        layerRenderer.draw(ctx, layer);
      } finally {
        ctx.restore();
      }
    }

    function requestFrame() {
      if (rafId !== null) return;

      rafId = requestAnimationFrame(() => {
        rafId = null;
        drawFrame();
      });
    }

    drawFrame();

    return () => {
      removeEditorStoreListener();
      removeBufferListener();
      removeImageListener();

      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [layerId]);

  return (
    <div
      className="layer-preview"
      data-active={active}
      data-locked={locked}
      data-visible={visible}
    >
      <canvas
        ref={canvasRef}
        className="layer-preview-canvas"
        width={72}
        height={72}
      />
    </div>
  );
}
