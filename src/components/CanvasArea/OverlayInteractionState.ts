import type { HandleType } from "./SelectionHandles";

export interface SelectionBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class OverlayInteractionState {
  //state
  private hoveredHandle: HandleType | null = null;
  private marquee: SelectionBounds | null = null;

  private readonly listeners = new Set<() => void>();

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

  //hoveredHandle
  getHoveredHandle() {
    return this.hoveredHandle;
  }

  setHoveredHandle(handle: HandleType | null) {
    if (this.hoveredHandle === handle) return;

    this.hoveredHandle = handle;
    this.notifyChange();
  }

  //marquee
  getMarquee() {
    return this.marquee;
  }

  setMarquee(bounds: SelectionBounds | null) {
    if (this.marquee === bounds) return;

    this.marquee = bounds;
    this.notifyChange();
  }
}
