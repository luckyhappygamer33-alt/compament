import { selectActiveEditor, useEditorStore } from "../../../store/editorStore";

import type { ToolType } from "../../../types/schema";
import type { Tool } from "./Tool";

export class ToolController {
  private tools: Map<ToolType, Tool>;

  constructor(tools: Map<ToolType, Tool>) {
    this.tools = tools;
  }

  private getActiveTool() {
    const editor = selectActiveEditor(useEditorStore.getState());
    if (!editor) return;

    return this.tools.get(editor.activeTool);
  }

  onMouseDown(e: MouseEvent) {
    this.getActiveTool()?.onMouseDown?.(e);
  }

  onMouseMove(e: MouseEvent) {
    this.getActiveTool()?.onMouseMove?.(e);
  }

  onMouseUp(e: MouseEvent) {
    this.getActiveTool()?.onMouseUp?.(e);
  }

  onClick(e: MouseEvent) {
    this.getActiveTool()?.onClick?.(e);
  }
}
