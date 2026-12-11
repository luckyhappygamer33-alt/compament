import { selectActiveEditor, useEditorStore } from "../../store/editorStore";

import { useSmoothWheelScroll } from "../../hooks/useSmoothWheelScroll";

import { type Element } from "../../types/schema";
import * as PropertyInput from "./PropertyInput";
import PropertySection from "./PropertySection/PropertySection";
import * as PropertyWidget from "./PropertyWidget";
import QuickEdit from "./QuickEdit/QuickEdit";
import * as SelectionProperties from "./SelectionProperties";

import "./PropertiesPanel.css";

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

export default function PropertiesPanel({ onBake }: { onBake: () => void }) {
  //editor data
  const activeEditor = useEditorStore(selectActiveEditor);
  const layers = activeEditor?.layers ?? [];
  const activeLayerId = activeEditor?.activeLayerId ?? null;
  const selectedElementIds = activeEditor
    ? (activeEditor.selectionsByLayerId[activeEditor.activeLayerId] ?? [])
    : [];

  //derived data
  const activeLayer = layers.find((layer) => layer.id === activeLayerId);
  const selectedElements =
    activeLayer?.elements.filter((element) =>
      selectedElementIds.includes(element.id),
    ) ?? [];

  //store actions
  const deleteElements = useEditorStore((state) => state.deleteElements);
  // const setSelectedElements = useEditorStore(
  //   (state) => state.setSelectedElements,
  // );
  const updateElements = useEditorStore((state) => state.updateElements);

  const propertiesScrollRef = useSmoothWheelScroll<HTMLDivElement>("y");

  const masterPropertiesObject =
    SelectionProperties.buildMasterPropertiesObject(selectedElements);
  const resolvedPropertyStates =
    SelectionProperties.resolveSelectionPropertyStates(
      selectedElements,
      masterPropertiesObject,
    );

  PropertyInput.useSelectionDraftSync(
    selectedElementIds,
    resolvedPropertyStates,
  );

  function addProperty(
    property: string,
    propertyState: SelectionProperties.PropertyState<unknown>,
    propertyPath: string[],
    inputValueType: string,
  ) {
    return (
      <div className="property-row property-row-single" key={property}>
        <label>{property}</label>
        <input
          {...PropertyInput.getPropertyInput(
            property,
            propertyPath,
            propertyState,
            inputValueType,
            selectedElementIds,
            (newValue) => {
              updateProperty(propertyPath, newValue);
            },
          )}
        />
      </div>
    );
  }

  function addPropertiesLevel(
    propertiesStatesLevel: Record<string, unknown>,
    currentPath: string[],
    masterLevel: SelectionProperties.PropertyBranch,
  ) {
    ///temp for rotation and cornerRadius properties
    const geometryKeys = ["rotation", "cornerRadius"];
    const firstGeometryKey =
      currentPath.length === 0
        ? geometryKeys.find((key) => key in propertiesStatesLevel)
        : undefined;
    ///temp
    const basicKeys = ["id", "type", "source"];

    const firstBasicKey =
      currentPath.length === 0
        ? basicKeys.find((key) => key in propertiesStatesLevel)
        : undefined;
    return Object.entries(propertiesStatesLevel).map(([property, value]) => {
      if (currentPath.length === 0 && basicKeys.includes(property)) {
        if (property !== firstBasicKey) return null;

        return (
          <section key="basic" className="property-basic-section">
            <div className="property-basic-section__title">
              Basic Properties
            </div>

            <div className="property-basic-section__body">
              {basicKeys.map((key) => {
                const state = propertiesStatesLevel[key];
                const type = masterLevel[key];

                if (
                  typeof type !== "string" ||
                  typeof state !== "object" ||
                  state === null
                ) {
                  return null;
                }

                return addProperty(
                  key,
                  state as SelectionProperties.PropertyState<unknown>,
                  [key],
                  type,
                );
              })}
            </div>
          </section>
        );
      }
      ///temp for rotation and cornerRadius properties
      if (currentPath.length === 0 && geometryKeys.includes(property)) {
        if (property !== firstGeometryKey) return null;

        return (
          <PropertySection key="geometry" title="Geometry">
            {geometryKeys.map((key) => {
              const state = propertiesStatesLevel[key];
              const type = masterLevel[key];

              if (typeof type !== "string" || !state) return null;

              return addProperty(
                key,
                state as SelectionProperties.PropertyState<unknown>,
                [key],
                type,
              );
            })}
          </PropertySection>
        );
      }
      ///temp
      if (typeof value !== "object" || value == null) return null;

      const node = masterLevel[property];
      if (!node) return null;

      const propertyPath = [...currentPath, property];
      const nested = currentPath.length > 0;

      const propertyWidget = PropertyWidget.getPropertyWidget(
        propertyPath,
        value,
        updateProperty,
      );

      if (propertyWidget) {
        if (typeof node !== "string" && currentPath.length < 2) {
          return (
            <PropertySection key={property} title={property} nested={nested}>
              {propertyWidget}
            </PropertySection>
          );
        }
        return (
          <div key={property} className="property-fields">
            {propertyWidget}
          </div>
        );
      }

      if (propertyPath.join(".") === "style.opacity") return null; //hide alpha from color)

      // Individual properties always render as inputs
      if (typeof node === "string") {
        return addProperty(
          property,
          value as SelectionProperties.PropertyState<unknown>,
          propertyPath,
          node,
        );
      }

      const children = addPropertiesLevel(
        value as Record<string, unknown>,
        propertyPath,
        node,
      );

      if (currentPath.length >= 2) {
        return (
          <div key={property} className="property-flat-group">
            {children}
          </div>
        );
      }

      return (
        <PropertySection key={property} title={property} nested={nested}>
          {children}
        </PropertySection>
      );
    });
  }

  function addProperties() {
    const propertyStatesTopLevel = resolvedPropertyStates;
    return addPropertiesLevel(
      propertyStatesTopLevel,
      [],
      masterPropertiesObject,
    );
  }

  function updateProperty(propertyPath: string[], newValue: unknown) {
    if (!activeLayer || selectedElements.length === 0) return;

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
    updateElements(activeLayer.id, changesById);
  }

  return (
    <div className="floating-panel properties-panel">
      <div className="panel-header">Properties</div>

      <QuickEdit
        masterPropertiesObject={masterPropertiesObject}
        resolvedPropertyStates={resolvedPropertyStates}
        selectedElementIds={selectedElementIds}
        onUpdate={updateProperty}
      />

      <div className="panel-body" ref={propertiesScrollRef}>
        {selectedElements.length === 0 ? (
          <span className="panel-empty">No elements selected</span>
        ) : (
          <div className="property-groups">
            {addProperties()}

            <div className="element-actions">
              <button
                type="button"
                className="element-action-button"
                onClick={onBake}
              >
                Bake
              </button>
              <button
                type="button"
                className="element-action-button"
                onClick={() => {
                  if (!activeLayer) return;

                  deleteElements(
                    activeLayer.id,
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
    </div>
  );
}
