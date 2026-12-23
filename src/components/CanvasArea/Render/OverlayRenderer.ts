import type { Layer, ToolType, Viewport } from "../../../types/schema";
import type { OverlayInteractionState } from "../OverlayInteractionState";
import { MarqueeRenderer } from "./MarqueeRenderer";
import { SelectionRenderer } from "./SelectionRenderer";

export class OverlayRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private readonly selectionRenderer = new SelectionRenderer();
  private readonly marqueeRenderer = new MarqueeRenderer(
    this.selectionRenderer,
  );

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Overlay 2D context not available");

    this.ctx = ctx;
  }

  drawFrame(
    layers: readonly Layer[],
    viewport: Viewport,
    activeTool: ToolType,
    selectedElementIds: readonly string[],
    overlayInteractionState: OverlayInteractionState,
  ) {
    const ctx = this.ctx;

    ctx.resetTransform();
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.drawArtboardOverlays(
      layers,
      viewport,
      activeTool,
      selectedElementIds,
      overlayInteractionState,
    );
  }

  private drawArtboardOverlays(
    layers: readonly Layer[],
    viewport: Viewport,
    activeTool: ToolType,
    selectedElementIds: readonly string[],
    overlayInteractionState: OverlayInteractionState,
  ) {
    const ctx = this.ctx;
    const { pan, zoom } = viewport;

    ctx.save();

    try {
      ctx.translate(pan.x, pan.y);
      ctx.scale(zoom, zoom);

      switch (activeTool) {
        case "select": {
          if (selectedElementIds.length === 0) return;

          this.selectionRenderer.draw(
            ctx,
            layers,
            selectedElementIds,
            overlayInteractionState.getHoveredHandle(),
            zoom,
          );
          break;
        }

        case "rectangleSelect": {
          const bounds = overlayInteractionState.getMarquee();
          if (!bounds) return;

          this.marqueeRenderer.draw(ctx, bounds, zoom);
          break;
        }
      }
    } finally {
      ctx.restore();
    }
  }

  resize(width: number, height: number) {
    if (this.canvas.width === width && this.canvas.height === height) return;

    this.canvas.width = width;
    this.canvas.height = height;
  }
}
