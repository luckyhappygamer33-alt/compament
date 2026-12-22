import type { RectangleElement } from "../../../../types/schema";
import type { CanvasContext } from "../../Render/RenderTypes";

export function drawRectangle(ctx: CanvasContext, element: RectangleElement) {
  ctx.beginPath();
  ctx.roundRect(
    element.position.x,
    element.position.y,
    element.size.width,
    element.size.height,
    element.cornerRadius,
  );
  ctx.fill();
}
