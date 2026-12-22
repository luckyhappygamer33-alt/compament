import { useElementStore } from "../../../store/elementStore";

import type { Layer } from "../../../types/schema";
import { bufferRegistry } from "../BufferRegistry";
import { elementRenderer } from "../Render/ElementRenderer";

export function bakeElements(
  layer: Layer,
  elementIds: readonly string[],
): void {
  if (layer.locked || !layer.visible) return;

  const selectedIds = new Set(elementIds);
  const bakedIds: string[] = [];

  bufferRegistry.mutateBuffer(layer.id, (ctx) => {
    for (const element of layer.elements) {
      if (!selectedIds.has(element.id)) continue;

      const success = elementRenderer.draw(ctx, element);

      if (success) {
        bakedIds.push(element.id);
      }
    }

    return bakedIds.length > 0;
  });

  if (bakedIds.length > 0) {
    useElementStore.getState().deleteElements(layer.id, bakedIds);
  }
}
