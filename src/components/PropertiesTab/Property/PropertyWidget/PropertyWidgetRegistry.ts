import type { ComponentType } from "react";

import type { PropertyBranch } from "../../SelectionProperties";
import { ColorPropertyWidget } from "./ColorPropertyWidget";

export const WIDGETS: Partial<
  Record<string, ComponentType<PropertyWidgetProps>>
> = {
  "style.fill.color": ColorPropertyWidget,
};

export interface PropertyWidgetProps {
  propertyPath: string[];
  propertyValues: PropertyBranch;
  selectedElementsCount: number;
  updateProperty: (propertyPath: string[], newValue: unknown) => void;
}

export function hasPropertyWidget(propertyPath: string[]) {
  return WIDGETS[propertyPath.join(".")] !== undefined;
}
