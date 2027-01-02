import { useEffect } from "react";

import { useEditorStore } from "../../store/editorStore";
import {
  deleteElements,
  selectSelectedElementIds,
  selectSelectedElements,
  updateElements,
} from "../../store/elementStore";
import { selectActiveLayer, selectActiveLayerId } from "../../store/layerStore";
import { clearDrafts } from "../../store/selectionDraftStore";

import { useSmoothWheelScroll } from "../../hooks/useSmoothWheelScroll";

import { type Element } from "../../types/schema";
import { bakeElements } from "../CanvasArea/Operations/bakeElements";
import { Property } from "./Property/Property";
import PropertySection from "./PropertySection/PropertySection";
import QuickEditWidget from "./QuickEditWidget/QuickEditWidget";
import { collectSelectionProperties } from "./SelectionProperties";

import "./PropertiesTab.css";

const BASIC_KEYS = ["id", "type", "source"];
const GEOMETRY_KEYS = ["rotation", "cornerRadius"];

function updatePropertyAtPath<T extends object>(
  object: T,
  path: string[],
  newValue: unknown,
): T {
  const [property, ...remainingPath] = path;
  if (!property) return object;

  if (remainingPath.length === 0) {
    const oldValue = (object as Record<string, unknown>)[property];

    const value =
      oldValue !== null &&
      typeof oldValue === "object" &&
      !Array.isArray(oldValue) &&
      newValue !== null &&
      typeof newValue === "object" &&
      !Array.isArray(newValue)
        ? { ...oldValue, ...newValue }
        : newValue;

    return {
      ...object,
      [property]: value,
    };
  }

  const currentValue = (object as Record<string, unknown>)[property];

  if (
    typeof currentValue !== "object" ||
    currentValue === null ||
    Array.isArray(currentValue)
  ) {
    return object;
  }

  return {
    ...object,
    [property]: updatePropertyAtPath(currentValue, remainingPath, newValue),
  };
}

function updateProperty(propertyPath: string[], newValue: unknown) {
  const state = useEditorStore.getState();
  const activeLayerId = selectActiveLayerId(state);
  const selectedElements = selectSelectedElements(state);

  if (activeLayerId === null || selectedElements.length === 0) return;

  const changesById: Record<string, Partial<Element>> = {};

  for (const element of selectedElements) {
    const updatedElement = updatePropertyAtPath(
      element,
      propertyPath,
      newValue,
    );

    const widthDifference = updatedElement.size.width - element.size.width;
    const heightDifference = updatedElement.size.height - element.size.height;

    changesById[element.id] = {
      ...updatedElement,
      position: {
        x: updatedElement.position.x - widthDifference / 2,
        y: updatedElement.position.y - heightDifference / 2,
      },
    };
  }

  updateElements(activeLayerId, changesById);
}

export default function PropertiesTab() {
  const selectedElements = useEditorStore(selectSelectedElements);
  const selectedElementIds = useEditorStore(selectSelectedElementIds);
  const activeLayerId = useEditorStore(selectActiveLayerId);

  const propertiesScrollRef = useSmoothWheelScroll<HTMLDivElement>("y");

  const selectionProperties = collectSelectionProperties(selectedElements);

  const selectionKey = selectedElementIds.join("|");
  const propertyKey = JSON.stringify(selectionProperties);

  useEffect(() => {
    clearDrafts();
  }, [selectionKey, propertyKey]);

  const propertyContext = {
    selectedElementIds,
    selectedElementsCount: selectedElements.length,
    onUpdate: updateProperty,
  };

  const firstBasicKey = BASIC_KEYS.find((key) => key in selectionProperties);

  const firstGeometryKey = GEOMETRY_KEYS.find(
    (key) => key in selectionProperties,
  );

  return (
    <>
      <QuickEditWidget
        selectionProperties={selectionProperties}
        selectedElementIds={selectedElementIds}
        selectedElementsCount={selectedElements.length}
        onUpdate={updateProperty}
      />

      <div className="panel-body" ref={propertiesScrollRef}>
        {selectedElements.length === 0 ? (
          <span className="properties-tab-empty">No elements selected</span>
        ) : (
          <div className="property-groups">
            {Object.entries(selectionProperties).map(([property, node]) => {
              if (BASIC_KEYS.includes(property)) {
                if (property !== firstBasicKey) return null;

                return (
                  <section key="basic" className="property-basic-section">
                    <div className="property-basic-section__title">
                      Basic Properties
                    </div>
                    <div className="property-basic-section__body">
                      {BASIC_KEYS.map((key) => {
                        const values = selectionProperties[key];

                        if (!Array.isArray(values)) return null;

                        return (
                          <Property
                            key={key}
                            node={values}
                            propertyPath={[key]}
                            {...propertyContext}
                          />
                        );
                      })}
                    </div>
                  </section>
                );
              }

              if (GEOMETRY_KEYS.includes(property)) {
                if (property !== firstGeometryKey) return null;

                return (
                  <PropertySection key="geometry" title="Geometry">
                    {GEOMETRY_KEYS.map((key) => {
                      const values = selectionProperties[key];

                      if (!Array.isArray(values)) return null;

                      return (
                        <Property
                          key={key}
                          node={values}
                          propertyPath={[key]}
                          {...propertyContext}
                        />
                      );
                    })}
                  </PropertySection>
                );
              }

              return (
                <Property
                  key={property}
                  node={node}
                  propertyPath={[property]}
                  {...propertyContext}
                />
              );
            })}

            <div className="element-actions">
              <button
                type="button"
                className="element-action-button"
                onClick={() => {
                  const state = useEditorStore.getState();
                  const layer = selectActiveLayer(state);
                  if (!layer) return;

                  bakeElements(layer, selectedElementIds);
                }}
              >
                Bake
              </button>
              <button
                type="button"
                className="element-action-button"
                onClick={() => {
                  if (activeLayerId === null) return;

                  deleteElements(
                    activeLayerId,
                    selectedElements.map((element) => element.id),
                  );
                }}
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
