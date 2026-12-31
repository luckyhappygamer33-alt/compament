import {
  ChevronDown,
  ChevronUp,
  Circle,
  Image as ImageIcon,
  Square,
  Trash2,
} from "lucide-react";

import { useEditorStore } from "../../store/editorStore";
import {
  deleteElement,
  moveElement,
  selectElementsMetadataList,
  selectSelectedElementIds,
  setSelectedElements,
} from "../../store/elementStore";
import {
  selectActiveLayerEditable,
  selectActiveLayerId,
} from "../../store/layerStore";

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
  const elementsMetadataList = useEditorStore(selectElementsMetadataList);
  const selectedElementIds = useEditorStore(selectSelectedElementIds);
  const activeLayerId = useEditorStore(selectActiveLayerId);
  const editable = useEditorStore(selectActiveLayerEditable);

  // Derived data
  const elements = [...elementsMetadataList].reverse();
  const selectedIds = new Set(selectedElementIds);

  const elementsScrollRef = useSmoothWheelScroll<HTMLDivElement>("y");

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
      {activeLayerId !== null &&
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
                  onClick: () => moveElement(activeLayerId, element.id, "up"),
                },
                {
                  title: "Move down",
                  icon: ChevronDown,
                  disabled: index === elements.length - 1,
                  onClick: () => moveElement(activeLayerId, element.id, "down"),
                },
                {
                  title: "Delete element",
                  icon: Trash2,
                  danger: true,
                  onClick: () => deleteElement(activeLayerId, element.id),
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
