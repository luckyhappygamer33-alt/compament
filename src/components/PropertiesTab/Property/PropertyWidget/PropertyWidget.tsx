import { type PropertyWidgetProps, WIDGETS } from "./PropertyWidgetRegistry";

import "./PropertyWidget.css";

export function PropertyWidget(props: PropertyWidgetProps) {
  const Widget = WIDGETS[props.propertyPath.join(".")];

  if (!Widget) return null;

  return <Widget {...props} />;
}
