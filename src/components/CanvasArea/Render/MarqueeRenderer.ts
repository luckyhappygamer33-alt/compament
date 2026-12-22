import type { SelectionBounds } from "../OverlayInteractionState";
import type { SelectionRenderer } from "./SelectionRenderer";

export class MarqueeRenderer {
  private readonly selectionRenderer: SelectionRenderer;

  constructor(selectionRenderer: SelectionRenderer) {
    this.selectionRenderer = selectionRenderer;
  }

  draw(ctx: CanvasRenderingContext2D, bounds: SelectionBounds, zoom: number) {
    this.selectionRenderer.drawSelection(ctx, bounds, zoom, {
      style: "dashed",
      color: "#ceff1a",
      lineWidth: 1.5,
      fill: "rgba(206, 255, 26, 0.08)",
    });
  }
}
