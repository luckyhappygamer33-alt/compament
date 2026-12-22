import { selectActiveEditor, useEditorStore } from "../../../store/editorStore";
import {
  setSelectedElements,
  updateElement,
  updateElements,
} from "../../../store/elementStore";

import type {
  BaseElement,
  Editor,
  Element,
  Viewport,
} from "../../../types/schema";
import { degToRad, normalizeDegrees } from "../../../utils/utils";
import type { OverlayInteractionState } from "../OverlayInteractionState";
import {
  getHandlePositions,
  getRotateHandlePosition,
  type HandleType,
  SELECTION_PADDING,
} from "../SelectionHandles";
import type { Tool } from "./Tool";

interface DragStartPositions {
  layerId: string;
  x: number;
  y: number;
}

const HANDLE_SIZE = 10;

export class SelectTool implements Tool {
  readonly type = "select";

  private canvas: HTMLCanvasElement;

  private readonly overlayInteractionState: OverlayInteractionState;

  private readonly removeEditorStoreListener: () => void;

  private isDragging = false;
  private isResizing = false;
  private isRotating = false;
  private didDrag = false;

  private activeHandle: HandleType | null = null;

  private dragStartMouse = { x: 0, y: 0 };
  private dragStartPositions = new Map<string, DragStartPositions>();

  private resizeStartMouse = { x: 0, y: 0 };
  private resizeStartBounds = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  };

  private rotateStartAngle = 0;
  private rotateStartElementAngle = 0;

  constructor(
    canvas: HTMLCanvasElement,
    interactionsState: OverlayInteractionState,
  ) {
    this.canvas = canvas;
    this.overlayInteractionState = interactionsState;

    this.removeEditorStoreListener = useEditorStore.subscribe(
      (state, previousState) => {
        const editor = selectActiveEditor(state);
        const previousEditor = selectActiveEditor(previousState);

        if (
          editor?.id !== previousEditor?.id ||
          editor?.activeLayerId !== previousEditor?.activeLayerId
        ) {
          this.endPointerInteraction();
          this.didDrag = false;
          this.clearHandlerHover();
        }
      },
    );
  }

  onMouseDown(e: MouseEvent): void {
    this.beginPointerInteraction(e);
  }

  onMouseMove(e: MouseEvent) {
    this.updatePointerInteraction(e);
  }

  onMouseUp(_e: MouseEvent) {
    this.endPointerInteraction();
  }

  onClick(e: MouseEvent) {
    if (this.didDrag) {
      this.didDrag = false;
      return;
    }

    this.handleSelectClick(e);
  }

  ///listeners
  dispose() {
    this.removeEditorStoreListener();
  }
  ///

  private beginPointerInteraction(e: MouseEvent) {
    this.didDrag = false;

    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    const mousePosition = this.getWorldPosition(e, editor.viewport);
    const selectedIds = this.getSelectedIds(editor);

    if (selectedIds.length === 0) return;

    if (selectedIds.length > 1) {
      this.beginMultiSelectionInteraction(mousePosition, selectedIds);
    } else {
      this.beginSingleSelectionInteraction(mousePosition, selectedIds[0]);
    }
  }

  private beginMultiSelectionInteraction(
    mousePosition: { x: number; y: number },
    selectedIds: readonly string[],
  ) {
    this.tryStartDrag(mousePosition, selectedIds);
  }

  private beginSingleSelectionInteraction(
    mousePosition: { x: number; y: number },
    selectedId: string,
  ) {
    this.tryStartRotate(mousePosition, selectedId);
    this.tryStartResize(mousePosition, selectedId);
    this.tryStartDrag(mousePosition, [selectedId]);
  }

  private tryStartRotate(
    mousePosition: { x: number; y: number },
    selectedId: string,
  ) {
    if (this.hasActivePointerInteraction()) return;

    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    const element = this.findSelectedElement(selectedId);
    if (!element) return;

    const zoom = editor.viewport.zoom;

    const localMousePosition = toLocalSpace(
      mousePosition.x,
      mousePosition.y,
      element,
    );
    const rotateHandlePosition = getRotateHandlePosition(
      element,
      SELECTION_PADDING,
      zoom,
    );
    const handleHitSize = HANDLE_SIZE / zoom;
    const rotateHandlePressed =
      localMousePosition.x >= rotateHandlePosition.x - handleHitSize / 2 &&
      localMousePosition.x <= rotateHandlePosition.x + handleHitSize / 2 &&
      localMousePosition.y >= rotateHandlePosition.y - handleHitSize / 2 &&
      localMousePosition.y <= rotateHandlePosition.y + handleHitSize / 2;

    if (!rotateHandlePressed) return false;
    this.startRotate(mousePosition, element);
  }

  private startRotate(
    mousePosition: { x: number; y: number },
    element: Element,
  ) {
    this.isRotating = true;
    const elementCenter = {
      x: element.position.x + element.size.width / 2,
      y: element.position.y + element.size.height / 2,
    };

    this.rotateStartAngle =
      (Math.atan2(
        mousePosition.y - elementCenter.y,
        mousePosition.x - elementCenter.x,
      ) *
        180) /
      Math.PI;
    this.rotateStartElementAngle = element.rotation;
  }

  private tryStartResize(
    mousePosition: { x: number; y: number },
    selectedId: string,
  ) {
    if (this.hasActivePointerInteraction()) return;

    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return null;

    const element = this.findSelectedElement(selectedId);
    if (!element) return;

    const zoom = editor.viewport.zoom;

    const localMousePosition = toLocalSpace(
      mousePosition.x,
      mousePosition.y,
      element,
    );
    const handleHitSize = HANDLE_SIZE / zoom;
    const resizeHandles = getHandlePositions(element, SELECTION_PADDING);

    for (const handle of resizeHandles) {
      const handlePressed =
        localMousePosition.x >= handle.x - handleHitSize / 2 &&
        localMousePosition.x <= handle.x + handleHitSize / 2 &&
        localMousePosition.y >= handle.y - handleHitSize / 2 &&
        localMousePosition.y <= handle.y + handleHitSize / 2;
      if (!handlePressed) continue;

      this.startResize(mousePosition, element, handle.type);

      return;
    }
  }

  private startResize(
    mousePosition: { x: number; y: number },
    element: Element,
    handle: HandleType,
  ) {
    this.isResizing = true;
    this.activeHandle = handle;

    this.resizeStartMouse = {
      x: mousePosition.x,
      y: mousePosition.y,
    };

    this.resizeStartBounds = {
      x: element.position.x,
      y: element.position.y,
      width: element.size.width,
      height: element.size.height,
    };
  }

  private tryStartDrag(
    mousePosition: { x: number; y: number },
    selectedIds: readonly string[],
  ) {
    if (this.isRotating || this.isResizing) return;
    const selectionPressed = this.pointHitsSelectedElements(
      mousePosition.x,
      mousePosition.y,
      selectedIds,
    );

    if (!selectionPressed) return;
    this.startDrag(mousePosition.x, mousePosition.y, selectedIds);
  }

  private pointHitsSelectedElements(
    x: number,
    y: number,
    selectedIds: readonly string[],
  ) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return false;

    const selectedSet = new Set(selectedIds);

    for (const layer of editor.layers) {
      if (!layer.visible || layer.locked) continue;

      for (const element of layer.elements) {
        if (selectedSet.has(element.id) && hitTest(element, x, y)) {
          return true;
        }
      }
    }

    return false;
  }

  private startDrag(
    worldX: number,
    worldY: number,
    selectedIds: readonly string[],
  ) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    this.isDragging = true;

    this.dragStartMouse = {
      x: worldX,
      y: worldY,
    };

    this.dragStartPositions.clear();

    const selectedSet = new Set(selectedIds);

    for (const layer of editor.layers) {
      if (layer.locked) continue;

      for (const element of layer.elements) {
        if (!selectedSet.has(element.id)) continue;

        this.dragStartPositions.set(element.id, {
          layerId: layer.id,
          x: element.position.x,
          y: element.position.y,
        });
      }
    }
  }

  private updatePointerInteraction(e: MouseEvent) {
    this.detectHandleHover(e);

    if (this.isDragging) this.applyDrag(e);
    if (this.isResizing) this.applyResize(e);
    if (this.isRotating) this.applyRotate(e);
  }

  private detectHandleHover(e: MouseEvent) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) {
      this.clearHandlerHover();
      return;
    }

    const selectedIds = this.getSelectedIds(editor);

    //multi-select has no handles
    if (selectedIds.length !== 1 || this.isDragging) {
      this.clearHandlerHover();
      return;
    }

    const selectedId = selectedIds[0];
    const { pan, zoom } = editor.viewport;

    const worldX = (e.offsetX - pan.x) / zoom;
    const worldY = (e.offsetY - pan.y) / zoom;
    const handleHitSize = HANDLE_SIZE / zoom;

    let found: HandleType | null = null;

    for (const layer of editor.layers) {
      const element = layer.elements.find((el) => el.id === selectedId);

      if (!element) continue;

      const local = toLocalSpace(worldX, worldY, element);

      for (const handle of getHandlePositions(element, SELECTION_PADDING)) {
        if (
          local.x >= handle.x - handleHitSize / 2 &&
          local.x <= handle.x + handleHitSize / 2 &&
          local.y >= handle.y - handleHitSize / 2 &&
          local.y <= handle.y + handleHitSize / 2
        ) {
          found = handle.type;
          break;
        }
      }

      const rotateHandle = getRotateHandlePosition(
        element,
        SELECTION_PADDING,
        zoom,
      );

      if (
        local.x >= rotateHandle.x - handleHitSize / 2 &&
        local.x <= rotateHandle.x + handleHitSize / 2 &&
        local.y >= rotateHandle.y - handleHitSize / 2 &&
        local.y <= rotateHandle.y + handleHitSize / 2
      ) {
        found = "rotate";
      }

      break;
    }

    if (found === this.overlayInteractionState.getHoveredHandle()) return;

    this.canvas.style.cursor = found ? "grab" : "default";
    this.overlayInteractionState.setHoveredHandle(found);
  }

  private clearHandlerHover() {
    if (this.overlayInteractionState.getHoveredHandle() === null) return;

    this.canvas.style.cursor = "default";

    this.overlayInteractionState.setHoveredHandle(null);
  }

  private applyDrag(e: MouseEvent) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    this.didDrag = true;

    const { x: worldX, y: worldY } = this.getWorldPosition(e, editor.viewport);

    const dx = worldX - this.dragStartMouse.x;
    const dy = worldY - this.dragStartMouse.y;

    const changesByLayer = new Map<string, Record<string, Partial<Element>>>();

    for (const [elementId, start] of this.dragStartPositions) {
      let changesById = changesByLayer.get(start.layerId);

      if (!changesById) {
        changesById = {};
        changesByLayer.set(start.layerId, changesById);
      }

      changesById[elementId] = {
        position: {
          x: start.x + dx,
          y: start.y + dy,
        },
      };
    }

    for (const [layerId, changesById] of changesByLayer) {
      updateElements(layerId, changesById);
    }
  }

  private applyResize(e: MouseEvent) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    this.didDrag = true;

    if (!this.activeHandle) return;

    const { x: worldX, y: worldY } = this.getWorldPosition(e, editor.viewport);

    const dx = worldX - this.resizeStartMouse.x;
    const dy = worldY - this.resizeStartMouse.y;
    const selectedIds = this.getSelectedIds(editor);

    if (selectedIds.length !== 1) return;
    const selectedId = selectedIds[0];

    for (const layer of editor.layers) {
      const element = layer.elements.find((el) => el.id === selectedId);

      if (!element) continue;

      const local = rotatePoint(dx, dy, element.rotation);
      const result = computeResize(
        this.activeHandle,
        this.resizeStartBounds,
        local,
        element.rotation,
        e.altKey,
      );

      updateElement(layer.id, selectedId, {
        position: {
          x: result.x,
          y: result.y,
        },
        size: {
          width: result.width,
          height: result.height,
        },
      });

      return;
    }
  }

  private applyRotate(e: MouseEvent) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    this.didDrag = true;

    const { x: worldX, y: worldY } = this.getWorldPosition(e, editor.viewport);

    const selectedIds = this.getSelectedIds(editor);

    if (selectedIds.length !== 1) return;
    const selectedId = selectedIds[0];

    for (const layer of editor.layers) {
      const element = layer.elements.find((el) => el.id === selectedId);

      if (!element) continue;

      const centerX = element.position.x + element.size.width / 2;
      const centerY = element.position.y + element.size.height / 2;
      const currentAngle =
        (Math.atan2(worldY - centerY, worldX - centerX) * 180) / Math.PI;
      const delta = currentAngle - this.rotateStartAngle;

      updateElement(layer.id, selectedId, {
        rotation: normalizeDegrees(this.rotateStartElementAngle + delta),
      });

      return;
    }
  }

  private endPointerInteraction() {
    this.endDrag();
    this.endResize();
    this.endRotate();
  }

  private endDrag() {
    this.isDragging = false;
    this.dragStartPositions.clear();
  }

  private endResize() {
    this.isResizing = false;
    this.activeHandle = null;
  }

  private endRotate() {
    this.isRotating = false;
  }

  private handleSelectClick(e: MouseEvent) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    const { pan, zoom } = editor.viewport;
    const { activeLayerId } = editor;

    const worldX = (e.offsetX - pan.x) / zoom;
    const worldY = (e.offsetY - pan.y) / zoom;

    const hits: string[] = [];

    for (const layer of editor.layers) {
      if (!layer.visible || layer.locked) continue;
      if (layer.id !== activeLayerId) continue;

      for (let i = layer.elements.length - 1; i >= 0; i--) {
        const element = layer.elements[i];
        if (hitTest(element, worldX, worldY)) {
          hits.push(element.id);
        }
      }
    }

    const selectedIds = this.getSelectedIds(editor);

    //empty click
    if (hits.length === 0) {
      if (!e.shiftKey) setSelectedElements([]);
      return;
    }

    //shift-click
    if (e.shiftKey) {
      const clickedId = hits[0];

      if (selectedIds.includes(clickedId)) {
        setSelectedElements(selectedIds.filter((id) => id !== clickedId));
      } else {
        setSelectedElements([...selectedIds, clickedId]);
      }
      return;
    }

    //normal click
    if (hits.length === 1) {
      setSelectedElements([hits[0]]);
      return;
    }

    //click-cycling (if single-select)
    if (selectedIds.length === 1) {
      const currentIndex = hits.indexOf(selectedIds[0]);

      setSelectedElements([hits[(currentIndex + 1) % hits.length]]);

      return;
    }

    setSelectedElements([hits[0]]);
  }

  //shared utility methods
  private getWorldPosition(e: MouseEvent, viewport: Viewport) {
    const rect = this.canvas.getBoundingClientRect();
    const { pan, zoom } = viewport;

    return {
      x: (e.clientX - rect.left - pan.x) / zoom,
      y: (e.clientY - rect.top - pan.y) / zoom,
    };
  }

  private findSelectedElement(selectedId: string): Element | null {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return null;

    for (const layer of editor.layers) {
      if (layer.locked) continue;

      const element = layer.elements.find(
        (element) => element.id === selectedId,
      );
      if (element) return element;
    }

    return null;
  }

  private hasActivePointerInteraction() {
    return this.isDragging || this.isResizing || this.isRotating;
  }

  private getSelectedIds(editor: Editor): readonly string[] {
    const { activeLayerId, selectionsByLayerId } = editor;

    if (!activeLayerId) return [];

    return selectionsByLayerId[activeLayerId] ?? [];
  }
}

function toLocalSpace(worldX: number, worldY: number, element: BaseElement) {
  const cx = element.position.x + element.size.width / 2;
  const cy = element.position.y + element.size.height / 2;

  const rotation = degToRad(element.rotation);

  const cos = Math.cos(-rotation);
  const sin = Math.sin(-rotation);
  const dx = worldX - cx;
  const dy = worldY - cy;
  return {
    x: cx + dx * cos - dy * sin,
    y: cy + dx * sin + dy * cos,
  };
}

function rotatePoint(dx: number, dy: number, angle: number) {
  const radians = degToRad(angle);
  const cos = Math.cos(-radians);
  const sin = Math.sin(-radians);
  return {
    x: dx * cos - dy * sin,
    y: dx * sin + dy * cos,
  };
}

function hitTest(
  element: BaseElement,
  x: number,
  y: number,
  padding = 0,
): boolean {
  const cx = element.position.x + element.size.width / 2;
  const cy = element.position.y + element.size.height / 2;
  const cos = Math.cos(-degToRad(element.rotation));
  const sin = Math.sin(-degToRad(element.rotation));
  const dx = x - cx;
  const dy = y - cy;
  const localX = cx + dx * cos - dy * sin;
  const localY = cy + dx * sin + dy * cos;

  return (
    localX >= element.position.x - padding &&
    localX <= element.position.x + element.size.width + padding &&
    localY >= element.position.y - padding &&
    localY <= element.position.y + element.size.height + padding
  );
}

function computeResize(
  handle: HandleType,
  b: { x: number; y: number; width: number; height: number },
  local: { x: number; y: number },
  rotation: number,
  alt: boolean,
) {
  const radians = degToRad(rotation);
  const MIN = 1;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  // compute new size
  let nw = b.width;
  let nh = b.height;

  if (handle === "e" || handle === "ne" || handle === "se")
    nw = Math.max(MIN, b.width + (alt ? local.x * 2 : local.x));
  if (handle === "w" || handle === "nw" || handle === "sw")
    nw = Math.max(MIN, b.width - (alt ? local.x * 2 : local.x));
  if (handle === "s" || handle === "se" || handle === "sw")
    nh = Math.max(MIN, b.height + (alt ? local.y * 2 : local.y));
  if (handle === "n" || handle === "ne" || handle === "nw")
    nh = Math.max(MIN, b.height - (alt ? local.y * 2 : local.y));

  // alt: center stays fixed — simple case
  if (alt) {
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    return { x: cx - nw / 2, y: cy - nh / 2, width: nw, height: nh };
  }

  // for each handle: offset of the FIXED point from element center, in local space
  const bw2 = b.width / 2;
  const bh2 = b.height / 2;
  const nw2 = nw / 2;
  const nh2 = nh / 2;

  const fixedOffset: Record<string, [number, number]> = {
    se: [-bw2, -bh2],
    sw: [bw2, -bh2],
    ne: [-bw2, bh2],
    nw: [bw2, bh2],
    n: [0, bh2],
    s: [0, -bh2],
    e: [-bw2, 0],
    w: [bw2, 0],
  };

  // same fixed point's offset in the NEW element
  const newFixedOffset: Record<string, [number, number]> = {
    se: [-nw2, -nh2],
    sw: [nw2, -nh2],
    ne: [-nw2, nh2],
    nw: [nw2, nh2],
    n: [0, nh2],
    s: [0, -nh2],
    e: [-nw2, 0],
    w: [nw2, 0],
  };

  const [fx, fy] = fixedOffset[handle];
  const [nfx, nfy] = newFixedOffset[handle];

  // fixed point in world space (using original bounds and rotation)
  const old_cx = b.x + bw2;
  const old_cy = b.y + bh2;
  const fixed_wx = old_cx + fx * cos - fy * sin;
  const fixed_wy = old_cy + fx * sin + fy * cos;

  // solve for new center: fixed_world = new_center + rotate(new_fixed_offset)
  const new_cx = fixed_wx - nfx * cos + nfy * sin;
  const new_cy = fixed_wy - nfx * sin - nfy * cos;

  return { x: new_cx - nw2, y: new_cy - nh2, width: nw, height: nh };
}
