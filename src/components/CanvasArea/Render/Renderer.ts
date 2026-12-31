import { selectActiveEditor, useEditorStore } from "../../../store/editorStore";
import { selectSelectedElementIds } from "../../../store/elementStore";

import { bufferRegistry } from "../BufferRegistry";
import type { OverlayInteractionState } from "../OverlayInteractionState";
import { EditorRenderer } from "./EditorRenderer";
import type { ElementRenderer } from "./ElementRenderer";
import { FPSRenderer } from "./FPSRender";
import { OverlayRenderer } from "./OverlayRenderer";
import { getRenderTarget } from "./RenderInvalidation";
import type { RenderTarget } from "./RenderTypes";

declare global {
  interface Window {
    __renderer?: Renderer;
  }
}

export class Renderer {
  private rafId: number | null = null;
  private disposed = false;

  private readonly editorRenderer: EditorRenderer;
  private readonly overlayRenderer: OverlayRenderer;
  private readonly fpsRenderer: FPSRenderer;

  private readonly overlayInteractionState: OverlayInteractionState;

  private readonly removeImageListener: () => void;
  private readonly removeBufferListener: () => void;
  private readonly removeInteractionListener: () => void;
  private readonly removeEditorStoreListener: () => void;

  private editorDirty = false;
  private overlayDirty = false;

  constructor(
    canvas: HTMLCanvasElement,
    overlayCanvas: HTMLCanvasElement,
    fpsCanvas: HTMLCanvasElement,
    elementRenderer: ElementRenderer,
    overlayInteractionState: OverlayInteractionState,
  ) {
    this.overlayInteractionState = overlayInteractionState;

    this.editorRenderer = new EditorRenderer(canvas, elementRenderer);
    this.overlayRenderer = new OverlayRenderer(overlayCanvas);
    this.fpsRenderer = new FPSRenderer(fpsCanvas);

    //subscriptions
    this.removeImageListener = elementRenderer.addChangeListener(() =>
      this.requestFrame("editor"),
    );
    this.removeBufferListener = bufferRegistry.addChangeListener(() =>
      this.requestFrame("editor"),
    );
    this.removeInteractionListener = overlayInteractionState.addChangeListener(
      () => {
        this.requestFrame("overlay");
      },
    );
    this.removeEditorStoreListener = useEditorStore.subscribe(
      (state, previousState) => {
        const target = getRenderTarget(
          state,
          previousState,
          this.overlayInteractionState,
        );

        if (target !== null) {
          this.requestFrame(target);
        }
      },
    );

    window.__renderer = this;
  }

  resizeOverlay(width: number, height: number) {
    this.overlayRenderer.resize(width, height);
  }

  drawFrame(redrawEditor = true, redrawOverlay = true) {
    const state = useEditorStore.getState();

    const editor = selectActiveEditor(state);
    if (!editor) return;

    const { viewport, artboardSize, layers, activeLayerId, activeTool } =
      editor;
    if (!artboardSize) return;

    const selectedElementIds = selectSelectedElementIds(state);

    if (redrawEditor) {
      this.editorRenderer.drawFrame(
        layers,
        activeLayerId,
        artboardSize,
        viewport,
      );
    }

    if (redrawOverlay) {
      this.overlayRenderer.drawFrame(
        layers,
        viewport,
        activeTool,
        selectedElementIds,
        this.overlayInteractionState,
      );
    }

    this.fpsRenderer.recordFrame();
  }

  requestFrame(target: RenderTarget = "both") {
    if (this.disposed) return; // frame request cancelled

    if (target === "editor" || target === "both") {
      this.editorDirty = true;
    }
    if (target === "overlay" || target === "both") {
      this.overlayDirty = true;
    }

    if (this.rafId !== null) return; //already requested

    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;

      // Preserve the pending rendering requests.
      const redrawEditor = this.editorDirty;
      const redrawOverlay = this.overlayDirty;

      // Reset flags for future rendering requests.
      this.editorDirty = false;
      this.overlayDirty = false;

      // Process the preserved requests.
      this.drawFrame(redrawEditor, redrawOverlay);
    });
  }

  dispose() {
    this.disposed = true;

    this.removeImageListener();
    this.removeBufferListener();
    this.removeInteractionListener();
    this.removeEditorStoreListener();

    this.fpsRenderer.dispose();

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    if (window.__renderer === this) {
      delete window.__renderer;
    }
  }
}
