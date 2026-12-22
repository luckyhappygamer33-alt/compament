export class BufferRegistry {
  //state
  private buffers = new Map<string, OffscreenCanvas>();
  private bufferRevisions = new Map<string, number>();
  private listeners = new Set<(layerId: string) => void>();

  private revision = 0; //for detecting the raster changes

  //buffer operations
  createBuffer(layerId: string, width: number, height: number) {
    const buffer = new OffscreenCanvas(width, height);

    this.buffers.set(layerId, buffer);
    this.bufferRevisions.set(layerId, ++this.revision);
    this.notifyChange(layerId);
  }

  deleteBuffer(layerId: string) {
    if (!this.buffers.delete(layerId)) return;

    this.bufferRevisions.delete(layerId);
    this.notifyChange(layerId);
  }

  mergeBuffer(sourceBufferId: string, destinationBufferId: string) {
    const sourceBuffer = this.getBuffer(sourceBufferId);
    if (!sourceBuffer) return;

    const operation = (ctx: OffscreenCanvasRenderingContext2D) => {
      ctx.drawImage(sourceBuffer, 0, 0);
      return true;
    };

    this.mutateBuffer(destinationBufferId, operation);
  }

  mutateBuffer(
    layerId: string,
    operation: (
      ctx: OffscreenCanvasRenderingContext2D,
      buffer: OffscreenCanvas,
    ) => boolean,
  ): boolean {
    const buffer = this.getBuffer(layerId);
    if (!buffer) return false;

    const ctx = buffer.getContext("2d");
    if (!ctx) return false;

    const changed = operation(ctx, buffer);

    if (changed) {
      this.bufferRevisions.set(layerId, ++this.revision);
      this.notifyChange(layerId);
    }

    return changed;
  }

  //listeners
  addChangeListener(listener: (layerId: string) => void) {
    this.listeners.add(listener);

    return () => {
      this.removeChangeListener(listener);
    };
  }

  private notifyChange(layerId: string) {
    for (const listener of this.listeners) {
      listener(layerId);
    }
  }

  removeChangeListener(listener: (layerId: string) => void) {
    this.listeners.delete(listener);
  }

  //buffer access
  getBuffer(layerId: string) {
    return this.buffers.get(layerId);
  }

  getBufferRevision(layerId: string) {
    return this.bufferRevisions.get(layerId) ?? 0;
  }
}

export const bufferRegistry = new BufferRegistry();
