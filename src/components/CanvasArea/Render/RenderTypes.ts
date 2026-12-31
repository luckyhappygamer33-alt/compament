export { type CanvasContext, type RenderTarget };

type CanvasContext =
  | CanvasRenderingContext2D
  | OffscreenCanvasRenderingContext2D;

type RenderTarget = "editor" | "overlay" | "both";
