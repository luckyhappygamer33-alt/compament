import type { Element, Layer, Size, Viewport } from "../../../types/schema";
import type { CanvasContext } from "../Render/RenderTypes";
import { CompositeManager } from "./CompositeManager";
import type { ElementRenderer } from "./ElementRenderer";
import { LayerRenderer } from "./LayerRenderer";

export class EditorRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private readonly elementRenderer: ElementRenderer;
  private readonly layerRenderer: LayerRenderer;
  private composite = new CompositeManager();

  constructor(canvas: HTMLCanvasElement, elementRenderer: ElementRenderer) {
    this.canvas = canvas;
    this.elementRenderer = elementRenderer;
    this.layerRenderer = new LayerRenderer(elementRenderer);

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Canvas 2D context not available");
    }

    this.ctx = ctx;
  }

  drawElement(ctx: CanvasContext, element: Element) {
    this.elementRenderer.draw(ctx, element);
  }

  private drawArtboard(
    ctx: CanvasRenderingContext2D,
    artboardSize: Size,
    zoom: number,
  ) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 20 / zoom;

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(0, 0, artboardSize.width, artboardSize.height);

    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
  }

  drawLayers(
    ctx: CanvasRenderingContext2D,
    layers: readonly Layer[],
    activeLayerId: string | null,
    artboardSize: Size,
  ) {
    const activeLayer = layers.find((layer) => layer.id === activeLayerId);

    if (this.composite.needsRebuild(layers, activeLayerId, artboardSize)) {
      this.composite.rebuild(
        layers,
        activeLayerId,
        artboardSize,
        this.layerRenderer.draw,
      );
    }

    const below = this.composite.getBelow();
    const above = this.composite.getAbove();

    if (below) ctx.drawImage(below, 0, 0);

    if (activeLayer?.visible) {
      this.layerRenderer.draw(ctx, activeLayer);
    }

    if (above) ctx.drawImage(above, 0, 0);
  }

  drawFrame(
    layers: readonly Layer[],
    activeLayerId: string | null,
    artboardSize: Size,
    viewport: Viewport,
  ) {
    const ctx = this.ctx;
    const { pan, zoom } = viewport;

    ctx.resetTransform();
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.save();

    try {
      ctx.translate(pan.x, pan.y);
      ctx.scale(zoom, zoom);

      this.drawArtboard(ctx, artboardSize, zoom);

      this.drawLayers(ctx, layers, activeLayerId, artboardSize);
    } finally {
      ctx.restore();
    }
  }
}
