import { bufferRegistry } from "../BufferRegistry";

interface StrokePoint {
  x: number;
  y: number;
}

interface StrokeStyle {
  color: string;
  width: number;
}

export function paintStroke(
  layerId: string,
  from: StrokePoint,
  to: StrokePoint,
  style: StrokeStyle,
): boolean {
  return bufferRegistry.mutateBuffer(layerId, (ctx) => {
    ctx.save();

    try {
      ctx.strokeStyle = style.color;
      ctx.lineWidth = style.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } finally {
      ctx.restore();
    }

    return true;
  });
}
