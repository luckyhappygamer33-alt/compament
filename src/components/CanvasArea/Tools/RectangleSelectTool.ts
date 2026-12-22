import { selectActiveEditor, useEditorStore } from "../../../store/editorStore";
import { addElement } from "../../../store/elementStore";

import type { BaseElement, Viewport } from "../../../types/schema";
import { degToRad } from "../../../utils/utils";
import { extractPixels } from "../Operations/extractPixels";
import type {
  OverlayInteractionState,
  SelectionBounds,
} from "../OverlayInteractionState";
import type { Tool } from "./Tool";

export class RectangleSelectTool implements Tool {
  readonly type = "rectangleSelect";

  private canvas: HTMLCanvasElement;

  private readonly overlayInteractionState: OverlayInteractionState;

  private isSelecting = false;

  private selectionStart = {
    x: 0,
    y: 0,
  };

  private selectionCurrent = {
    x: 0,
    y: 0,
  };

  constructor(
    canvas: HTMLCanvasElement,
    overlayInteractionState: OverlayInteractionState,
  ) {
    this.canvas = canvas;
    this.overlayInteractionState = overlayInteractionState;
  }

  onMouseDown(e: MouseEvent) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;
    const { x, y } = this.getWorldPosition(e, editor.viewport);

    this.isSelecting = true;

    this.selectionStart = { x, y };
    this.selectionCurrent = { x, y };

    this.overlayInteractionState.setMarquee(null);
  }

  onMouseMove(e: MouseEvent) {
    if (!this.isSelecting) return;

    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    this.selectionCurrent = this.getWorldPosition(e, editor.viewport);

    const selection = this.getSelectionRect();

    this.overlayInteractionState.setMarquee(
      selection.width > 1 && selection.height > 1 ? selection : null,
    );
  }

  onMouseUp() {
    if (!this.isSelecting) return;

    this.isSelecting = false;

    const selection = this.getSelectionRect();

    this.overlayInteractionState.setMarquee(null);

    if (selection.width < 1 || selection.height < 1) {
      return;
    }

    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    const { activeLayerId, layers } = editor;

    if (!activeLayerId) return;

    const activeLayer = layers.find((layer) => layer.id === activeLayerId);

    if (!activeLayer) return;

    const hasOverlap = activeLayer.elements.some((element) =>
      this.selectionOverlapsElement(selection, element),
    );

    if (hasOverlap) return;

    extractPixels(activeLayerId, selection, addElement);
  }

  onClick(_e: MouseEvent) {
    // Rectangle selection uses drag events,
    // not click.
  }

  private getWorldPosition(e: MouseEvent, viewport: Viewport) {
    const rect = this.canvas.getBoundingClientRect();
    const { pan, zoom } = viewport;

    return {
      x: (e.clientX - rect.left - pan.x) / zoom,
      y: (e.clientY - rect.top - pan.y) / zoom,
    };
  }

  private getSelectionRect(): SelectionBounds {
    const x = Math.min(this.selectionStart.x, this.selectionCurrent.x);

    const y = Math.min(this.selectionStart.y, this.selectionCurrent.y);

    const width = Math.abs(this.selectionCurrent.x - this.selectionStart.x);

    const height = Math.abs(this.selectionCurrent.y - this.selectionStart.y);

    return {
      x,
      y,
      width,
      height,
    };
  }

  private selectionOverlapsElement(
    selection: SelectionBounds,
    element: BaseElement,
  ): boolean {
    const centerX = element.position.x + element.size.width / 2;
    const centerY = element.position.y + element.size.height / 2;
    const halfWidth = element.size.width / 2;
    const halfHeight = element.size.height / 2;

    const cos = Math.abs(Math.cos(degToRad(element.rotation)));
    const sin = Math.abs(Math.sin(degToRad(element.rotation)));

    const boundingBoxHalfWidth = halfWidth * cos + halfHeight * sin;

    const boundingBoxHalfHeight = halfWidth * sin + halfHeight * cos;

    return !(
      selection.x + selection.width < centerX - boundingBoxHalfWidth ||
      selection.x > centerX + boundingBoxHalfWidth ||
      selection.y + selection.height < centerY - boundingBoxHalfHeight ||
      selection.y > centerY + boundingBoxHalfHeight
    );
  }
}
