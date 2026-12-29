import { getActiveEditor } from "../store/editorStore";
import { addElement } from "../store/elementStore";
import { useLayerStore } from "../store/layerStore";

import { uid } from "../utils/utils";

export function addTestElements(count: number) {
  const editor = getActiveEditor();

  if (!editor || !Number.isInteger(count) || count < 1) return;

  const { activeLayerId, artboardSize } = editor;
  const { width, height } = artboardSize;

  const columns = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / columns);

  const size = Math.min(100, width, height);

  for (let i = 0; i < count; i++) {
    addElement(activeLayerId, {
      id: uid(),
      type: "rectangle",
      position: {
        x: ((i % columns) / Math.max(1, columns - 1)) * (width - size),
        y: (Math.floor(i / columns) / Math.max(1, rows - 1)) * (height - size),
      },
      size: {
        width: size,
        height: size,
      },
      rotation: 0,
      cornerRadius: 0,
      style: {
        opacity: 1,
        fill: {
          type: "solid",
          color: {
            r: 74,
            g: 144,
            b: 217,
            a: 1,
          },
        },
      },
    });
  }
}

export function addTestLayers(count: number, elementsPerLayer = 0) {
  if (!getActiveEditor()) return;

  const { addLayer } = useLayerStore.getState();

  for (let i = 0; i < count; i++) {
    addLayer();

    if (elementsPerLayer > 0) {
      addTestElements(elementsPerLayer);
    }
  }
}
