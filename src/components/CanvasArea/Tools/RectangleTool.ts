import { selectActiveEditor, useEditorStore } from "../../../store/editorStore";
import { addElement } from "../../../store/elementStore";

import { uid } from "../../../utils/utils";
import type { Tool } from "./Tool";

const RECTANGLE_SIZE = 100;

export class RectangleTool implements Tool {
  readonly type = "rectangle";

  onClick(e: MouseEvent) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    const { activeLayerId, viewport } = editor;
    if (!activeLayerId) return;

    const { pan, zoom } = viewport;

    const worldX = (e.offsetX - pan.x) / zoom;
    const worldY = (e.offsetY - pan.y) / zoom;
    const size = RECTANGLE_SIZE;

    addElement(activeLayerId, {
      id: uid(),
      type: "rectangle",
      position: {
        x: worldX - size / 2,
        y: worldY - size / 2,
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
          color: { r: 74, g: 144, b: 217, a: 1 },
        },
      },
    });
  }
}
