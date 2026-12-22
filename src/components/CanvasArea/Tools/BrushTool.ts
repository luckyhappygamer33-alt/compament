import { selectActiveEditor, useEditorStore } from "../../../store/editorStore";

import type { Viewport } from "../../../types/schema";
import { paintStroke } from "../Operations/paintStroke";
import type { Tool } from "./Tool";

export class BrushTool implements Tool {
  readonly type = "brush";

  private canvas: HTMLCanvasElement;

  private isDrawing = false;
  private lastBrushPos = { x: 0, y: 0 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  onMouseDown(e: MouseEvent) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    this.isDrawing = true;
    this.lastBrushPos = this.getWorldPosition(e, editor.viewport);
  }

  onMouseMove(e: MouseEvent) {
    if (!this.isDrawing) return;

    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    const { activeLayerId, viewport } = editor;
    if (!activeLayerId) return;

    const currentBrushPos = this.getWorldPosition(e, viewport);

    const success = paintStroke(
      activeLayerId,
      this.lastBrushPos,
      currentBrushPos,
      {
        color: "#000000",
        width: 8,
      },
    );

    if (!success) return;

    this.lastBrushPos = currentBrushPos;
  }

  onMouseUp() {
    this.isDrawing = false;
  }

  private getWorldPosition(e: MouseEvent, viewport: Viewport) {
    const rect = this.canvas.getBoundingClientRect();
    const { pan, zoom } = viewport;

    return {
      x: (e.clientX - rect.left - pan.x) / zoom,
      y: (e.clientY - rect.top - pan.y) / zoom,
    };
  }
}
