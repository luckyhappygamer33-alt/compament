import { selectActiveEditor, useEditorStore } from "../../../store/editorStore";
import { addElement } from "../../../store/elementStore";

import { uid } from "../../../utils/utils";
import type { Tool } from "./Tool";

const ELLIPSE_DIAMETER = 100;

export class EllipseTool implements Tool {
  readonly type = "ellipse";

  onClick(e: MouseEvent) {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    const { activeLayerId, viewport } = editor;
    if (!activeLayerId) return;

    const { pan, zoom } = viewport;

    const worldX = (e.offsetX - pan.x) / zoom;
    const worldY = (e.offsetY - pan.y) / zoom;
    const size = ELLIPSE_DIAMETER;

    addElement(activeLayerId, {
      id: uid(),
      type: "ellipse",
      position: {
        x: worldX - size / 2,
        y: worldY - size / 2,
      },
      size: {
        width: size,
        height: size,
      },
      rotation: 0,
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
