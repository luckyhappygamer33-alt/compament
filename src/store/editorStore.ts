import { create } from "zustand";

import { bufferRegistry } from "../components/CanvasArea/BufferRegistry";
import type { Editor, ToolType, Viewport } from "../types/schema";
import { uid } from "../utils/utils";
import { makeLayer } from "./layerStore";

export interface EditorStore {
  // State
  editors: Record<string, Editor>;
  activeEditorId: string | null;

  // Actions
  initProject: (width: number, height: number) => void;
  createEditor: (name: string, width: number, height: number) => string;
  renameEditor: (id: string, name: string) => void;
  closeEditor: (id: string) => void;
  setActiveEditor: (id: string) => void;
  setViewport: (changes: Partial<Viewport>) => void;
  setActiveTool: (tool: ToolType) => void;
}

//selectors
export const selectHasProject = (state: EditorStore) =>
  selectActiveEditor(state) !== null;

export const selectEditorIds = (state: EditorStore) =>
  Object.keys(state.editors);

export const selectActiveEditorId = (state: EditorStore) =>
  state.activeEditorId;

export const selectActiveEditorName = (state: EditorStore) =>
  selectActiveEditor(state)?.name ?? null;

export const selectEditorName = (editorId: string) => (state: EditorStore) =>
  state.editors[editorId]?.name ?? "";

export const selectArtboardSize = (state: EditorStore) =>
  selectActiveEditor(state)?.artboardSize ?? null;

export const selectViewportZoom = (state: EditorStore) =>
  selectActiveEditor(state)?.viewport.zoom ?? 1;

export const selectActiveTool = (state: EditorStore) =>
  selectActiveEditor(state)?.activeTool ?? null;

export const selectActiveEditor = (state: EditorStore): Editor | null => {
  //because we only store activeEditorId, so we have just one source of truth
  const id = state.activeEditorId;
  return id ? (state.editors[id] ?? null) : null;
};

export const getActiveEditor = (): Editor | null => {
  //retrieves the state itself
  return selectActiveEditor(useEditorStore.getState());
};

export const useEditorStore = create<EditorStore>()((set, get) => ({
  editors: {},
  activeEditorId: null,

  initProject: (width, height) => {
    for (const editor of Object.values(get().editors)) {
      for (const layer of editor.layers) {
        bufferRegistry.deleteBuffer(layer.id);
      }
    }

    const editorId = get().createEditor("Untitled", width, height);

    set((state) => ({
      editors: { [editorId]: state.editors[editorId] },
      activeEditorId: editorId,
    }));
  },

  createEditor: (name, width, height) => {
    const firstLayer = makeLayer("Layer 1");
    const editor: Editor = {
      id: uid(),
      name,
      artboardSize: { width, height },
      viewport: {
        zoom: 1,
        pan: { x: 0, y: 0 },
      },
      viewportInitialized: false,
      layers: [firstLayer],
      activeLayerId: firstLayer.id,
      selectionsByLayerId: {
        [firstLayer.id]: [],
      },
      rootElementId: null,
      activeTool: "select",
    };

    bufferRegistry.createBuffer(firstLayer.id, width, height);

    set((state) => ({
      editors: {
        ...state.editors,
        [editor.id]: editor,
      },
    }));

    return editor.id;
  },

  renameEditor: (id, name) =>
    set((state) => {
      const editor = state.editors[id];
      if (!editor || editor.name === name) return state;

      return {
        editors: {
          ...state.editors,
          [id]: { ...editor, name },
        },
      };
    }),

  closeEditor: (id) => {
    const state = get();
    const editor = state.editors[id];

    if (!editor) return;

    const editorIds = Object.keys(state.editors);
    if (editorIds.length <= 1) return;

    for (const layer of editor.layers) {
      bufferRegistry.deleteBuffer(layer.id);
    }

    const index = editorIds.indexOf(id);

    const editors = { ...state.editors };
    delete editors[id];

    const activeEditorId =
      state.activeEditorId === id
        ? (editorIds[index + 1] ?? editorIds[index - 1])
        : state.activeEditorId;

    set({
      editors,
      activeEditorId,
    });
  },

  setActiveEditor: (id) =>
    set((state) => {
      if (!state.editors[id] || state.activeEditorId === id) return state;

      return { activeEditorId: id };
    }),

  setViewport: (changes) =>
    set((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            viewport: {
              ...editor.viewport,
              ...changes,
            },
            viewportInitialized: true,
          },
        },
      };
    }),

  setActiveTool: (tool) =>
    set((state) => {
      const editor = selectActiveEditor(state);
      if (!editor || editor.activeTool === tool) return state;

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            activeTool: tool,
          },
        },
      };
    }),
}));

export const {
  initProject,
  createEditor,
  renameEditor,
  closeEditor,
  setActiveEditor,
  setViewport,
  setActiveTool,
} = useEditorStore.getState();
