import type { ToolType } from "../../../types/schema";

export interface Tool {
  readonly type: ToolType;

  onMouseDown?(e: MouseEvent): void;
  onMouseMove?(e: MouseEvent): void;
  onMouseUp?(e: MouseEvent): void;
  onClick?(e: MouseEvent): void;
}
