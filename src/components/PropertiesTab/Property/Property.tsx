import { memo } from "react";

import PropertySection from "../PropertySection/PropertySection";
import {
  getPropertyValueType,
  type PropertyNode,
  resolvePropertyState,
} from "../SelectionProperties";
import { PropertyInput } from "./PropertyInput";
import { PropertyWidget } from "./PropertyWidget/PropertyWidget";
import { hasPropertyWidget } from "./PropertyWidget/PropertyWidgetRegistry";

import "./Property.css";

interface PropertyProps {
  node: PropertyNode;
  propertyPath: string[];
  selectedElementIds: string[];
  selectedElementsCount: number;
  onUpdate: (propertyPath: string[], newValue: unknown) => void;
}

function PropertyBase({
  node,
  propertyPath,
  selectedElementIds,
  selectedElementsCount,
  onUpdate,
}: PropertyProps) {
  const property = propertyPath[propertyPath.length - 1]!;

  if (propertyPath.join(".") === "style.opacity") return null;

  //individual property
  if (Array.isArray(node)) {
    return (
      <div className="property-row property-row-single">
        <label>{property}</label>

        <PropertyInput
          property={property}
          propertyPath={propertyPath}
          propertyState={resolvePropertyState(node, selectedElementsCount)}
          inputValueType={getPropertyValueType(node)}
          selectedElementIds={selectedElementIds}
          onUpdate={(value) => onUpdate(propertyPath, value)}
        />
      </div>
    );
  }

  //nested properties
  const isWidget = hasPropertyWidget(propertyPath);

  const children = isWidget ? (
    <PropertyWidget
      propertyPath={propertyPath}
      propertyValues={node}
      selectedElementsCount={selectedElementsCount}
      updateProperty={onUpdate}
    />
  ) : (
    Object.entries(node).map(([key, childNode]) => (
      <Property
        key={key}
        node={childNode}
        propertyPath={[...propertyPath, key]}
        selectedElementIds={selectedElementIds}
        selectedElementsCount={selectedElementsCount}
        onUpdate={onUpdate}
      />
    ))
  );

  if (propertyPath.length >= 3) {
    return (
      <div className={isWidget ? "property-fields" : "property-flat-group"}>
        {children}
      </div>
    );
  }

  return (
    <PropertySection title={property} nested={propertyPath.length > 1}>
      {children}
    </PropertySection>
  );
}

export const Property = memo(PropertyBase, (previous, current) => {
  return (
    previous.node === current.node &&
    previous.selectedElementIds === current.selectedElementIds &&
    previous.selectedElementsCount === current.selectedElementsCount &&
    previous.onUpdate === current.onUpdate &&
    previous.propertyPath.length === current.propertyPath.length &&
    previous.propertyPath.every(
      (key, index) => key === current.propertyPath[index],
    )
  );
});
