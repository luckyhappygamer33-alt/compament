import {
  type EditorStore,
  selectActiveEditor,
} from "../../../store/editorStore";
import { selectSelectedElementIds } from "../../../store/elementStore";

import type { Editor } from "../../../types/schema";
import type { OverlayInteractionState } from "../OverlayInteractionState";
import type { RenderTarget } from "./RenderTypes";

function getOverlayType(
  editor: Editor,
  selectedElementIds: readonly string[],
  overlayInteractionState: OverlayInteractionState,
) {
  if (editor.activeTool === "select" && selectedElementIds.length > 0)
    return "selection";

  if (
    editor.activeTool === "rectangleSelect" &&
    overlayInteractionState.getMarquee() !== null
  )
    return "marquee";

  return "none";
}

function shouldRedrawEditor(editor: Editor, previousEditor: Editor) {
  return (
    editor.viewport !== previousEditor.viewport ||
    editor.layers !== previousEditor.layers ||
    editor.artboardSize !== previousEditor.artboardSize ||
    editor.activeLayerId !== previousEditor.activeLayerId
  );
}

function shouldRedrawOverlay(
  editor: Editor,
  previousEditor: Editor,
  selection: readonly string[],
  previousSelection: readonly string[],
  overlayInteractionState: OverlayInteractionState,
) {
  const overlay = getOverlayType(editor, selection, overlayInteractionState);
  const previousOverlay = getOverlayType(
    previousEditor,
    previousSelection,
    overlayInteractionState,
  );

  const viewportChanged = editor.viewport !== previousEditor.viewport;

  const layersChanged = editor.layers !== previousEditor.layers;

  return (
    overlay !== previousOverlay ||
    (overlay !== "none" && viewportChanged) ||
    (overlay === "selection" &&
      (layersChanged || selection !== previousSelection))
  );
}

export function getRenderTarget(
  state: EditorStore,
  previousState: EditorStore,
  overlayInteractionState: OverlayInteractionState,
): RenderTarget | null {
  const editor = selectActiveEditor(state);
  const previousEditor = selectActiveEditor(previousState);

  if (editor === previousEditor) return null;

  if (!editor || !previousEditor || editor.id !== previousEditor.id)
    return "both";

  const redrawEditor = shouldRedrawEditor(editor, previousEditor);
  const redrawOverlay = shouldRedrawOverlay(
    editor,
    previousEditor,
    selectSelectedElementIds(state),
    selectSelectedElementIds(previousState),
    overlayInteractionState,
  );

  if (redrawEditor && redrawOverlay) return "both";
  if (redrawEditor) return "editor";
  if (redrawOverlay) return "overlay";

  return null;
}
