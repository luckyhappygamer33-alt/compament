import type { ToolController } from "../Tools/ToolController";
import { ViewportController } from "./ViewportController";

export class InputHandler {
  private viewportController: ViewportController;
  private toolController: ToolController;

  constructor(
    toolController: ToolController,
    viewportController: ViewportController,
  ) {
    this.toolController = toolController;
    this.viewportController = viewportController;
  }

  handleWheel = (e: WheelEvent) => {
    this.viewportController.onWheel(e);
  };

  handleMouseDown = (e: MouseEvent) => {
    if (e.button === 1) this.viewportController.onMouseDown(e); // middle mouse button
    if (e.button === 0) this.toolController.onMouseDown(e);
  };

  handleMouseMove = (e: MouseEvent) => {
    this.viewportController.onMouseMove(e);
    this.toolController.onMouseMove(e);
  };

  handleMouseUp = (e: MouseEvent) => {
    if (e.button === 1) this.viewportController.onMouseUp();
    if (e.button === 0) this.toolController.onMouseUp(e);
  };

  handleMouseClick = (e: MouseEvent) => {
    this.toolController.onClick(e);
  };
}
