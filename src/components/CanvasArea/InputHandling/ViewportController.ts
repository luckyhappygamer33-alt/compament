import type { Viewport } from "../../../types/schema";

interface ViewportControllerActions {
  getViewport: () => Viewport;
  setViewport: (changes: Partial<Viewport>) => void;
}

export class ViewportController {
  private actions: ViewportControllerActions;

  private isPanning = false;
  private lastMousePos = { x: 0, y: 0 };

  constructor(actions: ViewportControllerActions) {
    this.actions = actions;
  }

  onWheel(e: WheelEvent) {
    e.preventDefault();

    const { zoom, pan } = this.actions.getViewport();

    const factor = e.deltaY < 0 ? 1.1 : 0.9;

    const newZoom = Math.max(0.05, Math.min(50, zoom * factor));

    const worldX = (e.offsetX - pan.x) / zoom;
    const worldY = (e.offsetY - pan.y) / zoom;

    this.actions.setViewport({
      zoom: newZoom,
      pan: {
        x: e.offsetX - worldX * newZoom,
        y: e.offsetY - worldY * newZoom,
      },
    });
  }

  onMouseDown(e: MouseEvent) {
    e.preventDefault();
    this.isPanning = true;

    this.lastMousePos = {
      x: e.clientX,
      y: e.clientY,
    };
  }

  onMouseMove(e: MouseEvent) {
    if (!this.isPanning) return;

    const { pan } = this.actions.getViewport();

    const dx = e.clientX - this.lastMousePos.x;
    const dy = e.clientY - this.lastMousePos.y;

    this.lastMousePos = {
      x: e.clientX,
      y: e.clientY,
    };

    this.actions.setViewport({
      pan: {
        x: pan.x + dx,
        y: pan.y + dy,
      },
    });
  }

  onMouseUp() {
    this.isPanning = false;
  }
}
