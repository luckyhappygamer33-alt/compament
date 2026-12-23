const FPS_MAX = 80;
export class FPSRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;

  private frameTimes: number[] = [];
  private fps = 0;
  private rafId: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("FPS 2D context not available");

    this.ctx = ctx;
    this.draw();
  }

  recordFrame() {
    this.frameTimes.push(performance.now());

    this.updateFPS();
    this.requestFrame();
  }

  private updateFPS() {
    const now = performance.now();

    while (this.frameTimes.length > 0 && now - this.frameTimes[0]! >= 1000) {
      this.frameTimes.shift();
    }

    const fps = this.frameTimes.length;

    if (fps === this.fps) return;

    this.fps = fps;
    this.draw();
  }

  private requestFrame() {
    if (this.rafId !== null || this.fps === 0) return;

    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;

      this.updateFPS();
      this.requestFrame();
    });
  }

  private getColor(): string {
    const clamped = Math.min(this.fps / FPS_MAX, 1);
    const hue = Math.round(clamped * 120);

    return `hsl(${hue}, 100%, 55%)`;
  }

  private draw() {
    const { ctx, canvas, fps } = this;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(0, 0, 0, 0.45";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = this.getColor();
    ctx.font = "11px monospace";

    ctx.fillText(fps === 0 ? "idle" : `${fps}FPS`, 4, 14);
  }

  dispose() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
