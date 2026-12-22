import type { Element } from "../../../types/schema";
import { degToRad } from "../../../utils/utils";
import type { CanvasContext } from "../Render/RenderTypes";
import { drawEllipse } from "./Elements/EllipseRenderer";
import { ImageRenderer } from "./Elements/ImageRenderer";
import { drawRectangle } from "./Elements/RectangleRenderer";

export class ElementRenderer {
  //state
  private readonly imageRenderer: ImageRenderer;
  private readonly listeners = new Set<() => void>();

  constructor() {
    this.imageRenderer = new ImageRenderer(() => {
      this.notifyChange();
    });
  }

  //rendering
  draw(ctx: CanvasContext, element: Element): boolean {
    ctx.save();

    try {
      this.prepareElementContext(ctx, element);

      switch (element.type) {
        case "rectangle":
          drawRectangle(ctx, element);
          return true;
        case "ellipse":
          drawEllipse(ctx, element);
          return true;
        case "image":
          return this.imageRenderer.draw(ctx, element);

        default:
          return false;
      }
    } finally {
      ctx.restore();
    }
  }

  //listeners
  addChangeListener(listener: () => void) {
    this.listeners.add(listener);

    return () => {
      this.removeChangeListener(listener);
    };
  }

  removeChangeListener(listener: () => void) {
    this.listeners.delete(listener);
  }

  private notifyChange() {
    for (const listener of this.listeners) {
      listener();
    }
  }
  //listeners

  private prepareElementContext(ctx: CanvasContext, element: Element) {
    ctx.globalAlpha = element.style.opacity;

    if (element.style.fill?.type === "solid") {
      const { r, g, b, a } = element.style.fill.color;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
    } else {
      ctx.fillStyle = "transparent";
    }

    const centerX = element.position.x + element.size.width / 2;
    const centerY = element.position.y + element.size.height / 2;

    ctx.translate(centerX, centerY);
    ctx.rotate(degToRad(element.rotation));
    ctx.translate(-centerX, -centerY);
  }
}

export const elementRenderer = new ElementRenderer();
