import type { ImageElement } from "../../../../types/schema";
import type { CanvasContext } from "../../Render/RenderTypes";

export class ImageRenderer {
  private images = new Map<string, HTMLImageElement>();
  private readonly onImageReady: () => void;

  constructor(onImageReady: () => void) {
    this.onImageReady = onImageReady;
  }

  draw(ctx: CanvasContext, element: ImageElement): boolean {
    let image = this.images.get(element.src);

    if (!image) {
      image = new Image();

      image.onload = () => this.onImageReady();

      this.images.set(element.src, image);
      image.src = element.src;

      return false;
    }

    if (!image.complete || image.naturalWidth === 0) return false;

    ctx.drawImage(
      image,
      element.position.x,
      element.position.y,
      element.size.width,
      element.size.height,
    );

    return true;
  }
}
