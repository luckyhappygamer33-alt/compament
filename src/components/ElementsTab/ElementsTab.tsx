import {
  ChevronDown,
  ChevronUp,
  Circle,
  Image as ImageIcon,
  Square,
  Trash2,
} from "lucide-react";

import { selectActiveEditor, useEditorStore } from "../../store/editorStore";
import {
  selectActiveSelection,
  useElementStore,
} from "../../store/elementStore";

import { useSmoothWheelScroll } from "../../hooks/useSmoothWheelScroll";

import TabRow from "../TabRow/TabRow";

import "./ElementsTab.css";

const ELEMENT_ICONS = {
  rectangle: Square,
  ellipse: Circle,
  image: ImageIcon,
};

const ELEMENT_NAMES = {
  rectangle: "Rectangle",
  ellipse: "Ellipse",
  image: "Image",
};

export default function ElementsTab() {
  // Editor data
  const activeLayer = useEditorStore((state) => {
    const editor = selectActiveEditor(state);

    return editor?.layers.find((layer) => layer.id === editor.activeLayerId);
  });

  const selectedElementIds = useEditorStore(selectActiveSelection);

  // Store actions
  const setSelectedElements = useElementStore(
    (state) => state.setSelectedElements,
  );

  const moveElement = useElementStore((state) => state.moveElement);

  const deleteElement = useElementStore((state) => state.deleteElement);

  const elementsScrollRef = useSmoothWheelScroll<HTMLDivElement>("y");

  // Derived data
  const elements = activeLayer ? [...activeLayer.elements].reverse() : [];

  const editable = Boolean(
    activeLayer && activeLayer.visible && !activeLayer.locked,
  );

  const selectedIds = new Set(selectedElementIds);

  // Selection
  function selectElement(id: string, additive: boolean) {
    if (!editable) return;

    if (!additive) {
      setSelectedElements([id]);
      return;
    }

    setSelectedElements(
      selectedIds.has(id)
        ? selectedElementIds.filter((selectedId) => selectedId !== id)
        : [...selectedElementIds, id],
    );
  }

  return (
    <div className="panel-body" ref={elementsScrollRef}>
      {activeLayer &&
        elements.map((element, index) => {
          const Icon = ELEMENT_ICONS[element.type];

          return (
            <TabRow
              key={element.id}
              name={ELEMENT_NAMES[element.type]}
              subtitle={element.id}
              active={selectedIds.has(element.id)}
              compact
              disabled={!editable}
              onSelect={(event) => selectElement(element.id, event.shiftKey)}
              visual={
                <div className="element-icon">
                  <Icon size={20} strokeWidth={1.5} />
                </div>
              }
              actions={[
                {
                  title: "Move up",
                  icon: ChevronUp,
                  disabled: index === 0,
                  onClick: () => moveElement(activeLayer.id, element.id, "up"),
                },
                {
                  title: "Move down",
                  icon: ChevronDown,
                  disabled: index === elements.length - 1,
                  onClick: () =>
                    moveElement(activeLayer.id, element.id, "down"),
                },
                {
                  title: "Delete element",
                  icon: Trash2,
                  danger: true,
                  onClick: () => deleteElement(activeLayer.id, element.id),
                },
              ]}
            />
          );
        })}

      {elements.length === 0 && (
        <div className="elements-tab-empty">No elements</div>
      )}
    </div>
  );
}
