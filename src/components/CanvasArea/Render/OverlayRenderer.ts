import type { Layer, ToolType, Viewport } from "../../../types/schema";
import type { OverlayInteractionState } from "../OverlayInteractionState";
import { MarqueeRenderer } from "./MarqueeRenderer";
import { SelectionRenderer } from "./SelectionRenderer";

const FPS_MAX = 80;

export class OverlayRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private readonly selectionRenderer = new SelectionRenderer();
  private readonly marqueeRenderer = new MarqueeRenderer(
    this.selectionRenderer,
  );

  private frameTimes: number[] = [];
  private fps = 0;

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
    this.drawScreenOverlays();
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

  private drawScreenOverlays() {
    this.drawFPS();
  }

  private getColor(fps: number): string {
    const clamped = Math.min(fps / FPS_MAX, 1);
    const hue = Math.round(clamped * 120);
    return `hsl(${hue}, 100%, 55%)`;
  }

  private drawFPS() {
    const { ctx, fps } = this;

    ctx.save();

    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(6, 6, 58, 20);

    ctx.fillStyle = this.getColor(fps);
    ctx.font = "11px monospace";

    ctx.fillText(fps === 0 ? "idle" : `${fps}FPS`, 10, 20);

    ctx.restore();
  }

  resize(width: number, height: number) {
    if (this.canvas.width === width && this.canvas.height === height) return;

    this.canvas.width = width;
    this.canvas.height = height;
  }

  recordFrame() {
    const now = performance.now();

    this.frameTimes.push(now);

    while (this.frameTimes.length > 0 && now - this.frameTimes[0] > 1000) {
      this.frameTimes.shift();
    }

    this.fps = this.frameTimes.length;
  }
}
