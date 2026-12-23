import { selectActiveEditor, useEditorStore } from "../../../store/editorStore";
import { selectActiveSelection } from "../../../store/elementStore";

import { bufferRegistry } from "../BufferRegistry";
import type { OverlayInteractionState } from "../OverlayInteractionState";
import { EditorRenderer } from "./EditorRenderer";
import type { ElementRenderer } from "./ElementRenderer";
import { FPSRenderer } from "./FPSRender";
import { OverlayRenderer } from "./OverlayRenderer";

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
      this.requestFrame(),
    );
    this.removeBufferListener = bufferRegistry.addChangeListener(() =>
      this.requestFrame(),
    );
    this.removeInteractionListener = overlayInteractionState.addChangeListener(
      () => {
        this.requestFrame();
      },
    );
    this.removeEditorStoreListener = useEditorStore.subscribe(
      (state, previousState) => {
        const editor = selectActiveEditor(state);
        const previousEditor = selectActiveEditor(previousState);

        if (editor !== previousEditor) {
          this.requestFrame();
        }
      },
    );

    window.__renderer = this;
  }

  resizeOverlay(width: number, height: number) {
    this.overlayRenderer.resize(width, height);
  }

  drawFrame() {
    const state = useEditorStore.getState();

    const editor = selectActiveEditor(state);
    if (!editor) return;

    const { viewport, artboardSize, layers, activeLayerId, activeTool } =
      editor;
    if (!artboardSize) return;

    const selectedElementIds = selectActiveSelection(state);

    this.editorRenderer.drawFrame(
      layers,
      activeLayerId,
      artboardSize,
      viewport,
    );

    this.overlayRenderer.drawFrame(
      layers,
      viewport,
      activeTool,
      selectedElementIds,
      this.overlayInteractionState,
    );

    this.fpsRenderer.recordFrame();
  }

  requestFrame() {
    if (this.disposed || this.rafId !== null) return; // already scheduled
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.drawFrame();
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
