import type { Layer } from "../../../types/schema";
import { degToRad } from "../../../utils/utils";
import type { Handle, HandleType } from "../SelectionHandles";
import {
  getHandlePositions,
  getRotateHandlePosition,
  SELECTION_PADDING,
} from "../SelectionHandles";

interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface SelectionDrawOptions {
  style: "solid" | "dashed";
  color: string;
  lineWidth: number;
  fill?: string;
  padding?: number;
  rotation?: number;
  handles?: boolean;
  rotateHandle?: boolean;
  hoveredHandle?: HandleType | null;
}

const SELECTION_COLOR = "#B5CF65";
const SELECTION_HALO = "#10151B";
const HANDLE_FILL = "#E2ECC1";
const HANDLE_BORDER = "#222B24";

const HANDLE_SIZE = 8;
const HANDLE_HOVER_SCALE = 1.5;

export class SelectionRenderer {
  private drawHandles(
    ctx: CanvasRenderingContext2D,
    element: {
      position: { x: number; y: number };
      size: { width: number; height: number };
      rotation: number;
    },
    padding: number,
    zoom: number,
    hoveredHandle: HandleType | null,
  ): Handle[] {
    const handles = getHandlePositions(element, padding);
    const handleSize = HANDLE_SIZE / zoom;

    for (const handle of handles) {
      const isHovered = hoveredHandle === handle.type;
      const finalHandleSize = isHovered
        ? handleSize * HANDLE_HOVER_SCALE
        : handleSize;

      ctx.beginPath();
      ctx.roundRect(
        handle.x - finalHandleSize / 2,
        handle.y - finalHandleSize / 2,
        finalHandleSize,
        finalHandleSize,
        1.5 / zoom,
      );

      ctx.fillStyle = isHovered ? SELECTION_COLOR : HANDLE_FILL;
      ctx.strokeStyle = HANDLE_BORDER;
      ctx.lineWidth = 1.5 / zoom;

      ctx.fill();
      ctx.stroke();
    }

    return handles;
  }

  private drawRotateHandle(
    ctx: CanvasRenderingContext2D,
    element: {
      position: { x: number; y: number };
      size: { width: number; height: number };
      rotation: number;
    },
    padding: number,
    zoom: number,
    hoveredHandle: HandleType | null,
    nHandle: Handle,
  ) {
    const rotateHandle = getRotateHandlePosition(element, padding, zoom);
    const isHovered = hoveredHandle === "rotate";
    const handleSize = HANDLE_SIZE / 2 / zoom;
    const finalHandleSize = isHovered
      ? handleSize * HANDLE_HOVER_SCALE
      : handleSize;

    // Rotation connector with contrast outline
    ctx.beginPath();
    ctx.moveTo(nHandle.x, nHandle.y);
    ctx.lineTo(rotateHandle.x, rotateHandle.y);

    ctx.strokeStyle = SELECTION_HALO;
    ctx.lineWidth = 3.5 / zoom;
    ctx.stroke();

    ctx.strokeStyle = SELECTION_COLOR;
    ctx.lineWidth = 1.5 / zoom;
    ctx.stroke();

    // Rotation handle
    ctx.beginPath();
    ctx.arc(rotateHandle.x, rotateHandle.y, finalHandleSize, 0, Math.PI * 2);

    ctx.fillStyle = isHovered ? SELECTION_COLOR : HANDLE_FILL;
    ctx.strokeStyle = HANDLE_BORDER;
    ctx.lineWidth = 1.5 / zoom;

    ctx.fill();
    ctx.stroke();
  }

  draw(
    ctx: CanvasRenderingContext2D,
    layers: readonly Layer[],
    selectedIds: readonly string[],
    hoveredHandle: HandleType | null,
    zoom: number,
  ) {
    const selectedSet = new Set(selectedIds);
    const isSingle = selectedIds.length === 1;

    for (const layer of layers) {
      for (const element of layer.elements) {
        if (!selectedSet.has(element.id)) continue;

        const bounds = {
          x: element.position.x,
          y: element.position.y,
          width: element.size.width,
          height: element.size.height,
        };

        if (!isSingle) {
          this.drawSelection(ctx, bounds, zoom, {
            style: "solid",
            color: SELECTION_HALO,
            lineWidth: 3.5,
            padding: SELECTION_PADDING,
            rotation: element.rotation,
          });
        }

        this.drawSelection(ctx, bounds, zoom, {
          style: "solid",
          color: SELECTION_COLOR,
          lineWidth: 1.5,
          padding: SELECTION_PADDING,
          rotation: element.rotation,
          handles: isSingle,
          rotateHandle: isSingle,
          hoveredHandle,
        });
      }
    }
  }

  drawSelection(
    ctx: CanvasRenderingContext2D,
    bounds: Bounds,
    zoom: number,
    options: SelectionDrawOptions,
  ) {
    const {
      style,
      color,
      lineWidth,
      fill,
      padding = 0,
      rotation = 0,
      handles = false,
      rotateHandle = false,
      hoveredHandle = null,
    } = options;

    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(degToRad(rotation));
    ctx.translate(-centerX, -centerY);

    const x = bounds.x - padding;
    const y = bounds.y - padding;
    const width = bounds.width + 2 * padding;
    const height = bounds.height + 2 * padding;

    // Optional selection fill
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, width, height);
    }

    if (style === "dashed") {
      ctx.setLineDash([6 / zoom, 3 / zoom]);
    }

    if (handles) {
      // Dark halo keeps the boundary visible on bright artwork
      ctx.strokeStyle = SELECTION_HALO;
      ctx.lineWidth = 3.5 / zoom;
      ctx.strokeRect(x, y, width, height);

      // Lime selection boundary
      ctx.strokeStyle = SELECTION_COLOR;
      ctx.lineWidth = 1.5 / zoom;
    } else {
      // Preserve caller-defined styling for other outlines
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth / zoom;
    }

    ctx.strokeRect(x, y, width, height);
    ctx.setLineDash([]);

    if (handles) {
      const element = {
        position: { x: bounds.x, y: bounds.y },
        size: { width: bounds.width, height: bounds.height },
        rotation,
      };

      const drawnHandles = this.drawHandles(
        ctx,
        element,
        padding,
        zoom,
        hoveredHandle,
      );

      if (rotateHandle) {
        const nHandle = drawnHandles.find((h) => h.type === "n")!;

        this.drawRotateHandle(
          ctx,
          element,
          padding,
          zoom,
          hoveredHandle,
          nHandle,
        );
      }
    }

    ctx.restore();
  }
}
