import { create } from "zustand";

import { bufferRegistry } from "../components/CanvasArea/BufferRegistry";
import type { Layer } from "../types/schema";
import { uid } from "../utils/utils";
import {
  type EditorStore,
  selectActiveEditor,
  useEditorStore,
} from "./editorStore";

interface LayerStore {
  //state

  //actions
  addLayer: () => void;
  moveLayer: (id: string, direction: "up" | "down") => void;
  renameLayer: (id: string, name: string) => void;
  deleteLayer: (id: string) => void;
  mergeLayer: (id: string) => void;
  setActiveLayer: (id: string) => void;
  toggleLayerVisibility: (id: string) => void;
  toggleLayerLock: (id: string) => void;
}

//selectors
const EMPTY_LAYERS: Layer[] = [];

export const selectActiveLayers = (state: EditorStore) =>
  selectActiveEditor(state)?.layers ?? EMPTY_LAYERS;

export const selectActiveLayerId = (state: EditorStore) =>
  selectActiveEditor(state)?.activeLayerId ?? null;

export const selectActiveLayer = (state: EditorStore): Layer | null => {
  const editor = selectActiveEditor(state);

  if (!editor) return null;

  return (
    editor.layers.find((layer) => layer.id === editor.activeLayerId) ?? null
  );
};

export const selectActiveLayerName = (state: EditorStore) =>
  selectActiveLayer(state)?.name ?? null;

export const selectActiveLayerEditable = (state: EditorStore) => {
  const layer = selectActiveLayer(state);

  return Boolean(layer && layer.visible && !layer.locked);
};

////
export function makeLayer(name: string): Layer {
  return {
    id: uid(),
    name,
    visible: true,
    locked: false,
    elements: [],
  };
}

export const useLayerStore = create<LayerStore>()(() => ({
  addLayer: () =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const newLayer = makeLayer(`Layer ${editor.layers.length + 1}`);

      const layers = [newLayer, ...editor.layers];

      const selectionsByLayerId = {
        ...editor.selectionsByLayerId,
        [newLayer.id]: [],
      };

      bufferRegistry.createBuffer(
        newLayer.id,
        editor.artboardSize.width,
        editor.artboardSize.height,
      );

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            layers,
            activeLayerId: newLayer.id,
            selectionsByLayerId,
          },
        },
      };
    }),

  moveLayer: (id, direction) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const index = editor.layers.findIndex((layer) => layer.id === id);

      if (index === -1) return state;

      const swapIndex = direction === "up" ? index - 1 : index + 1;

      if (swapIndex < 0 || swapIndex >= editor.layers.length) return state;

      const layers = [...editor.layers];

      const temp = layers[index];
      layers[index] = layers[swapIndex];
      layers[swapIndex] = temp;

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            layers,
          },
        },
      };
    }),

  renameLayer: (id, name) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const layerIndex = editor.layers.findIndex((layer) => layer.id === id);

      if (layerIndex === -1) return state;

      const trimmedName = name.trim();
      if (!trimmedName) return state;

      const layer = editor.layers[layerIndex];
      if (layer.name === trimmedName) return state;

      const layers = [...editor.layers];

      layers[layerIndex] = {
        ...layer,
        name: trimmedName,
      };

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            layers,
          },
        },
      };
    }),

  deleteLayer: (id) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const target = editor.layers.find((layer) => layer.id === id);

      if (!target || editor.layers.length <= 1) return state;

      const layers = editor.layers.filter((layer) => layer.id !== id);

      const activeLayerId =
        editor.activeLayerId === id ? layers[0].id : editor.activeLayerId;

      const selectionsByLayerId = {
        ...editor.selectionsByLayerId,
      };

      delete selectionsByLayerId[id];

      bufferRegistry.deleteBuffer(id);

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            layers,
            activeLayerId,
            selectionsByLayerId,
          },
        },
      };
    }),

  mergeLayer: (id) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const layerIndex = editor.layers.findIndex((layer) => layer.id === id);

      if (layerIndex < 0 || layerIndex >= editor.layers.length - 1)
        return state;

      const source = editor.layers[layerIndex];
      const destination = editor.layers[layerIndex + 1];

      // Merge raster buffers
      bufferRegistry.mergeBuffer(source.id, destination.id);

      // Merge elements
      const mergedDestination: Layer = {
        ...destination,
        elements: [...destination.elements, ...source.elements],
      };

      const layers = [...editor.layers];

      layers.splice(layerIndex, 2, mergedDestination);

      // Merge selections
      const mergedIds = [
        ...new Set([
          ...(editor.selectionsByLayerId[destination.id] ?? []),
          ...(editor.selectionsByLayerId[source.id] ?? []),
        ]),
      ];

      const selectionsByLayerId = {
        ...editor.selectionsByLayerId,
      };

      delete selectionsByLayerId[source.id];

      selectionsByLayerId[destination.id] = mergedIds;

      const activeLayerId =
        editor.activeLayerId === source.id
          ? destination.id
          : editor.activeLayerId;

      bufferRegistry.deleteBuffer(source.id);

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            layers,
            activeLayerId,
            selectionsByLayerId,
          },
        },
      };
    }),

  setActiveLayer: (id) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);

      if (!editor || id === editor.activeLayerId) return state;

      if (!editor.layers.some((layer) => layer.id === id)) return state;

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            activeLayerId: id,
          },
        },
      };
    }),

  toggleLayerVisibility: (id) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const target = editor.layers.find((layer) => layer.id === id);

      if (!target) return state;

      const layers = editor.layers.map((layer) =>
        layer.id === id ? { ...layer, visible: !layer.visible } : layer,
      );

      const selectionsByLayerId = target.visible
        ? { ...editor.selectionsByLayerId, [id]: [] }
        : editor.selectionsByLayerId;

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            layers,
            selectionsByLayerId,
          },
        },
      };
    }),

  toggleLayerLock: (id) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const target = editor.layers.find((layer) => layer.id === id);

      if (!target) return state;

      const layers = editor.layers.map((layer) =>
        layer.id === id ? { ...layer, locked: !layer.locked } : layer,
      );

      const selectionsByLayerId = !target.locked
        ? { ...editor.selectionsByLayerId, [id]: [] }
        : editor.selectionsByLayerId;

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            layers,
            selectionsByLayerId,
          },
        },
      };
    }),
}));

export const {
  addLayer,
  moveLayer,
  renameLayer,
  deleteLayer,
  mergeLayer,
  setActiveLayer,
  toggleLayerVisibility,
  toggleLayerLock,
} = useLayerStore.getState();
