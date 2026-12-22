import {
  selectActiveEditor,
  setViewport,
  useEditorStore,
} from "../../../store/editorStore";

import type { Size, Viewport } from "../../../types/schema";

const FIT_PADDING = 40;

export class ViewportController {
  private viewportSize: Size | null = null;
  private isPanning = false;
  private lastMousePos = { x: 0, y: 0 };

  private readonly removeEditorStoreListener: () => void;

  constructor() {
    this.removeEditorStoreListener = useEditorStore.subscribe(
      (state, previousState) => {
        const editor = selectActiveEditor(state);
        const previousEditor = selectActiveEditor(previousState);

        if (
          editor?.id !== previousEditor?.id ||
          editor?.artboardSize !== previousEditor?.artboardSize ||
          editor?.viewportInitialized !== previousEditor?.viewportInitialized
        ) {
          this.initializeViewport();
        }
      },
    );
  }

  onWheel(e: WheelEvent) {
    e.preventDefault();

    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    const { zoom, pan } = editor.viewport;

    const factor = e.deltaY < 0 ? 1.1 : 0.9;

    const newZoom = Math.max(0.05, Math.min(50, zoom * factor));

    const worldX = (e.offsetX - pan.x) / zoom;
    const worldY = (e.offsetY - pan.y) / zoom;

    setViewport({
      zoom: newZoom,
      pan: {
        x: e.offsetX - worldX * newZoom,
        y: e.offsetY - worldY * newZoom,
      },
    });
  }

  onMouseDown(e: MouseEvent) {
    e.preventDefault();

    this.isPanning = true;

    this.lastMousePos = {
      x: e.clientX,
      y: e.clientY,
    };
  }

  onMouseMove(e: MouseEvent) {
    if (!this.isPanning) return;

    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    const { pan } = editor.viewport;

    const dx = e.clientX - this.lastMousePos.x;
    const dy = e.clientY - this.lastMousePos.y;

    this.lastMousePos = {
      x: e.clientX,
      y: e.clientY,
    };

    setViewport({
      pan: {
        x: pan.x + dx,
        y: pan.y + dy,
      },
    });
  }

  onMouseUp() {
    this.isPanning = false;
  }

  setViewportSize(width: number, height: number) {
    this.viewportSize = { width, height };

    this.initializeViewport();
  }

  initializeViewport() {
    const editor = selectActiveEditor(useEditorStore.getState());

    if (!editor || editor.viewportInitialized) return;
    if (editor.viewportInitialized) return;

    this.fitViewport();
  }

  fitViewport() {
    const editor = selectActiveEditor(useEditorStore.getState());

    if (!editor || !editor.artboardSize || !this.viewportSize) return;

    const viewport = calculateFitViewport(
      this.viewportSize,
      editor.artboardSize,
    );

    if (!viewport) return;

    setViewport(viewport);
  }

  dispose() {
    this.removeEditorStoreListener();
  }
}

export function calculateFitViewport(
  viewportSize: Size,
  artboardSize: Size,
): Viewport | null {
  const { width, height } = viewportSize;

  if (width <= FIT_PADDING * 2 || height <= FIT_PADDING * 2) return null;
  if (artboardSize.width <= 0 || artboardSize.height <= 0) return null;

  const zoom = Math.min(
    (width - FIT_PADDING * 2) / artboardSize.width,
    (height - FIT_PADDING * 2) / artboardSize.height,
  );

  return {
    zoom,
    pan: {
      x: (width - artboardSize.width * zoom) / 2,
      y: (height - artboardSize.height * zoom) / 2,
    },
  };
}
