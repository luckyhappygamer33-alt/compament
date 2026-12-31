import { create } from "zustand";

import type { Element } from "../types/schema";
import type { EditorStore } from "./editorStore";
import { selectActiveEditor, useEditorStore } from "./editorStore";
import { selectActiveLayer } from "./layerStore";

type ElementListItem = Pick<Element, "id" | "type">;

interface ElementStore {
  //state

  //actions
  addElement: (layerId: string, element: Element) => void;

  updateElement: (
    layerId: string,
    elementId: string,
    changes: Partial<Element>,
  ) => void;

  updateElements: (
    layerId: string,
    changesById: Record<string, Partial<Element>>,
  ) => void;

  deleteElement: (layerId: string, elementId: string) => void;

  deleteElements: (layerId: string, elementIds: string[]) => void;

  moveElement: (
    layerId: string,
    elementId: string,
    direction: "up" | "down",
  ) => void;

  setSelectedElements: (ids: string[]) => void;
}

//selectors
const EMPTY_SELECTION: string[] = [];

export const selectSelectedElementIds = (state: EditorStore): string[] => {
  const editor = selectActiveEditor(state);
  if (!editor) return EMPTY_SELECTION;

  return editor.selectionsByLayerId[editor.activeLayerId] ?? EMPTY_SELECTION;
};

const EMPTY_ELEMENTS: readonly Element[] = [];

let previousElements: readonly Element[] = EMPTY_ELEMENTS;
let cachedElementList: readonly ElementListItem[] = [];

export function selectElementsMetadataList(state: EditorStore) {
  const elements = selectActiveLayer(state)?.elements ?? EMPTY_ELEMENTS;

  if (elements === previousElements) return cachedElementList;

  previousElements = elements;

  const metadataUnchanged =
    elements.length === cachedElementList.length &&
    elements.every(
      (element, index) =>
        element.id === cachedElementList[index].id &&
        element.type === cachedElementList[index].type,
    );

  if (metadataUnchanged) return cachedElementList;

  cachedElementList = elements.map(({ id, type }) => ({
    id,
    type,
  }));

  return cachedElementList;
}

////
let previousSelectionElements = EMPTY_ELEMENTS;
let previousSelectedIds: readonly string[] = EMPTY_SELECTION;
let cachedSelectedElements = EMPTY_ELEMENTS;

export function selectSelectedElements(state: EditorStore): readonly Element[] {
  const elements = selectActiveLayer(state)?.elements ?? EMPTY_ELEMENTS;

  const selectedIds = selectSelectedElementIds(state);

  if (
    elements === previousSelectionElements &&
    selectedIds === previousSelectedIds
  )
    return cachedSelectedElements;

  previousSelectionElements = elements;
  previousSelectedIds = selectedIds;

  if (selectedIds.length === 0) {
    cachedSelectedElements = EMPTY_ELEMENTS;
    return cachedSelectedElements;
  }

  const ids = new Set(selectedIds);
  const selectedElements = elements.filter((element) => ids.has(element.id));

  const selectionUnchanged =
    selectedElements.length === cachedSelectedElements.length &&
    selectedElements.every(
      (element, index) => element === cachedSelectedElements[index],
    );

  if (selectionUnchanged) return cachedSelectedElements;

  cachedSelectedElements = selectedElements;

  return cachedSelectedElements;
}

export const useElementStore = create<ElementStore>()(() => ({
  addElement: (layerId, element) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const target = editor.layers.find((layer) => layer.id === layerId);

      if (!target) return state;

      const layers = editor.layers.map((layer) =>
        layer.id === layerId
          ? {
              ...layer,
              elements: [...layer.elements, element],
            }
          : layer,
      );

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

  updateElement: (layerId, elementId, changes) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const layerIndex = editor.layers.findIndex(
        (layer) => layer.id === layerId,
      );

      if (layerIndex === -1) return state;

      const layer = editor.layers[layerIndex];

      const elementIndex = layer.elements.findIndex(
        (element) => element.id === elementId,
      );

      if (elementIndex === -1) return state;

      const elements = [...layer.elements];

      elements[elementIndex] = {
        ...elements[elementIndex],
        ...changes,
      } as Element;

      const layers = [...editor.layers];

      layers[layerIndex] = {
        ...layer,
        elements,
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

  updateElements: (layerId, changesById) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const layerIndex = editor.layers.findIndex(
        (layer) => layer.id === layerId,
      );

      if (layerIndex === -1) return state;

      const layer = editor.layers[layerIndex];

      if (layer.locked || !layer.visible) return state;

      let hasMatch = false;

      const elements = layer.elements.map((element) => {
        const changes = changesById[element.id];
        if (!changes) return element;

        hasMatch = true;

        return {
          ...element,
          ...changes,
        } as Element;
      });

      if (!hasMatch) return state;

      const layers = [...editor.layers];

      layers[layerIndex] = {
        ...layer,
        elements,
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

  deleteElement: (layerId, elementId) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const targetLayer = editor.layers.find((layer) => layer.id === layerId);

      if (!targetLayer || !targetLayer.elements.some((e) => e.id === elementId))
        return state;

      const layers = editor.layers.map((layer) =>
        layer.id === layerId
          ? {
              ...layer,
              elements: layer.elements.filter(
                (element) => element.id !== elementId,
              ),
            }
          : layer,
      );

      const selectionsByLayerId = {
        ...editor.selectionsByLayerId,
        [layerId]: (editor.selectionsByLayerId[layerId] ?? []).filter(
          (id) => id !== elementId,
        ),
      };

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

  deleteElements: (layerId, elementIds) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);

      if (!editor || elementIds.length === 0) return state;

      const layerIndex = editor.layers.findIndex(
        (layer) => layer.id === layerId,
      );

      if (layerIndex === -1) return state;

      const layer = editor.layers[layerIndex];
      const ids = new Set(elementIds);

      const elements = layer.elements.filter((element) => !ids.has(element.id));

      if (elements.length === layer.elements.length) return state;

      const layers = [...editor.layers];

      layers[layerIndex] = {
        ...layer,
        elements,
      };

      const selectionsByLayerId = {
        ...editor.selectionsByLayerId,
        [layerId]: (editor.selectionsByLayerId[layerId] ?? []).filter(
          (id) => !ids.has(id),
        ),
      };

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

  moveElement: (layerId, elementId, direction) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const layerIndex = editor.layers.findIndex(
        (layer) => layer.id === layerId,
      );

      if (layerIndex === -1) return state;

      const layer = editor.layers[layerIndex];

      if (layer.locked || !layer.visible) return state;

      const index = layer.elements.findIndex(
        (element) => element.id === elementId,
      );

      if (index === -1) return state;

      const swapIndex = direction === "up" ? index + 1 : index - 1;

      if (swapIndex < 0 || swapIndex >= layer.elements.length) return state;

      const elements = [...layer.elements];

      const temp = elements[index];
      elements[index] = elements[swapIndex];
      elements[swapIndex] = temp;

      const layers = [...editor.layers];

      layers[layerIndex] = {
        ...layer,
        elements,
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

  setSelectedElements: (ids) =>
    useEditorStore.setState((state) => {
      const editor = selectActiveEditor(state);
      if (!editor) return state;

      const activeLayer = editor.layers.find(
        (layer) => layer.id === editor.activeLayerId,
      );

      if (!activeLayer || !activeLayer.visible || activeLayer.locked)
        return state;

      const validIds = new Set(
        activeLayer.elements.map((element) => element.id),
      );

      const selection = [...new Set(ids.filter((id) => validIds.has(id)))];

      const selectionsByLayerId = {
        ...editor.selectionsByLayerId,
        [activeLayer.id]: selection,
      };

      return {
        editors: {
          ...state.editors,
          [editor.id]: {
            ...editor,
            selectionsByLayerId,
          },
        },
      };
    }),
}));

export const {
  addElement,
  updateElement,
  updateElements,
  deleteElement,
  deleteElements,
  moveElement,
  setSelectedElements,
} = useElementStore.getState();
