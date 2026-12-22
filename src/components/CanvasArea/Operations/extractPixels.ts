import type { Element } from "../../../types/schema";
import { uid } from "../../../utils/utils";
import { bufferRegistry } from "../BufferRegistry";

interface PixelBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function extractPixels(
  layerId: string,
  bounds: PixelBounds,
  addElement: (layerId: string, element: Element) => void,
): boolean {
  return bufferRegistry.mutateBuffer(layerId, (ctx, buffer) => {
    const x = Math.max(0, Math.floor(bounds.x));
    const y = Math.max(0, Math.floor(bounds.y));

    const right = Math.min(buffer.width, Math.ceil(bounds.x + bounds.width));

    const bottom = Math.min(buffer.height, Math.ceil(bounds.y + bounds.height));

    const width = right - x;
    const height = bottom - y;

    if (width <= 0 || height <= 0) return false;

    const imageData = ctx.getImageData(x, y, width, height);
    const tempCanvas = document.createElement("canvas");

    tempCanvas.width = width;
    tempCanvas.height = height;

    const tempCtx = tempCanvas.getContext("2d");
    if (!tempCtx) return false;

    tempCtx.putImageData(imageData, 0, 0);

    const src = tempCanvas.toDataURL("image/png");

    addElement(layerId, {
      id: uid(),
      type: "image",
      src,
      position: { x, y },
      size: { width, height },
      rotation: 0,
      style: {
        opacity: 1,
      },
    });

    ctx.clearRect(x, y, width, height);

    return true;
  });
}
