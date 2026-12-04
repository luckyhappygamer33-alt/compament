import type { Viewport } from "../../../types/schema";
import { ViewportController } from "./ViewportController";

import type { ElementTool } from "../Tools/ElementTool";
import type { InteractionTool } from "../Tools/InteractionTool";
import type { DrawingTool } from "../Tools/DrawingTool";

interface InputActions {
  getViewport: () => Viewport;
  setViewport: (changes: Partial<Viewport>) => void;
}

export class InputHandler {
  private viewportController: ViewportController;

  private elementTool: ElementTool;
  private interactionTool: InteractionTool;
  private drawingTool: DrawingTool;

  constructor(
    actions: InputActions,
    elementTool: ElementTool,
    interactionTool: InteractionTool,
    drawingTool: DrawingTool,
  ) {
    this.viewportController = new ViewportController(actions);

    this.elementTool = elementTool;
    this.interactionTool = interactionTool;
    this.drawingTool = drawingTool;
  }

  handleWheel = (e: WheelEvent) => {
    this.viewportController.onWheel(e);
  };

  handleMouseDown = (e: MouseEvent) => {
    if (e.button === 1) this.viewportController.onMouseDown(e); // middle mouse button
    if (e.button === 0) this.interactionTool.onMouseDown(e);
    if (e.button === 0) this.drawingTool.onMouseDown(e);
  };

  handleMouseMove = (e: MouseEvent) => {
    this.viewportController.onMouseMove(e);

    this.interactionTool.onMouseMove(e);
    this.drawingTool.onMouseMove(e);
  };

  handleMouseUp = (e: MouseEvent) => {
    if (e.button === 1) this.viewportController.onMouseUp();

    if (e.button === 0) {
      this.interactionTool.onMouseUp(e);
      this.drawingTool.onMouseUp(e);
    }
  };

  handleMouseClick = (e: MouseEvent) => {
    this.interactionTool.onClick(e);
    this.elementTool.onClick(e);
  };
}
