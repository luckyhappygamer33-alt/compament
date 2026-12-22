import type { Layer } from "../../../types/schema";
import { bufferRegistry } from "../BufferRegistry";
import type { CanvasContext } from "../Render/RenderTypes";
import type { ElementRenderer } from "./ElementRenderer";

export class LayerRenderer {
  private readonly elementRenderer: ElementRenderer;

  constructor(elementRenderer: ElementRenderer) {
    this.elementRenderer = elementRenderer;
  }

  draw = (ctx: CanvasContext, layer: Layer): void => {
    const buffer = bufferRegistry.getBuffer(layer.id);

    if (buffer) {
      ctx.drawImage(buffer, 0, 0);
    }

    for (const element of layer.elements) {
      this.elementRenderer.draw(ctx, element);
    }
  };
}
