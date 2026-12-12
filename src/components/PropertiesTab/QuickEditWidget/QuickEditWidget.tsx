import { type ReactNode, useState } from "react";

import * as PropertyInput from "../PropertyInput";
import * as SelectionProperties from "../SelectionProperties";

import "./QuickEditWidget.css";

type QuickKey = "x" | "y" | "width" | "height" | "rotation" | "opacity";

type QuickField = {
  key: QuickKey;
  label: string;
  path: string[];
  unit: string;
};

const QUICK_FIELDS: QuickField[] = [
  { key: "x", label: "Position X", path: ["position", "x"], unit: "px" },
  { key: "y", label: "Position Y", path: ["position", "y"], unit: "px" },
  { key: "width", label: "Width", path: ["size", "width"], unit: "px" },
  { key: "height", label: "Height", path: ["size", "height"], unit: "px" },
  { key: "rotation", label: "Rotation", path: ["rotation"], unit: "°" },
  { key: "opacity", label: "Opacity", path: ["style", "opacity"], unit: "" },
];

const ICONS: Record<QuickKey, ReactNode> = {
  x: (
    <text
      x="12"
      y="12"
      textAnchor="middle"
      dominantBaseline="central"
      fill="currentColor"
      stroke="none"
      fontSize="16"
      fontWeight="700"
    >
      X
    </text>
  ),
  y: (
    <text
      x="12"
      y="12"
      textAnchor="middle"
      dominantBaseline="central"
      fill="currentColor"
      stroke="none"
      fontSize="16"
      fontWeight="700"
    >
      Y
    </text>
  ),
  width: (
    <>
      <rect x="7" y="5" width="10" height="14" rx="1" />
      <path d="M3 12h18m-16-2-2 2 2 2m14-4 2 2-2 2" />
    </>
  ),
  height: (
    <>
      <rect x="5" y="7" width="14" height="10" rx="1" />
      <path d="M12 3v18m-2-16 2-2 2 2m-4 14 2 2 2-2" />
    </>
  ),
  rotation: (
    <>
      <path d="M20 11a8 8 0 1 0-2 6" />
      <path d="M20 4v7h-7" />
    </>
  ),
  opacity: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none" />
    </>
  ),
};

function QuickIcon({ name }: { name: QuickKey }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

function resolveField(
  field: QuickField,
  master: SelectionProperties.PropertyBranch,
  states: Record<string, unknown>,
) {
  let definition: unknown = master;
  let state: unknown = states;

  for (const part of field.path) {
    if (
      !definition ||
      typeof definition !== "object" ||
      !state ||
      typeof state !== "object"
    ) {
      return null;
    }

    definition = (definition as Record<string, unknown>)[part];
    state = (state as Record<string, unknown>)[part];
  }

  if (typeof definition !== "string" || !state || typeof state !== "object") {
    return null;
  }

  return {
    inputType: definition,
    propertyState: state as SelectionProperties.PropertyState<unknown>,
  };
}

type QuickEditWidgetProps = {
  masterPropertiesObject: SelectionProperties.PropertyBranch;
  resolvedPropertyStates: Record<string, unknown>;
  selectedElementIds: string[];
  onUpdate: (path: string[], value: unknown) => void;
};

export default function QuickEditWidget({
  masterPropertiesObject,
  resolvedPropertyStates,
  selectedElementIds,
  onUpdate,
}: QuickEditWidgetProps) {
  const [selectedKey, setSelectedKey] = useState<QuickKey>("width");
  const [pickerOpen, setPickerOpen] = useState(false);

  const availableFields = QUICK_FIELDS.filter((field) =>
    resolveField(field, masterPropertiesObject, resolvedPropertyStates),
  );

  const activeField =
    availableFields.find((field) => field.key === selectedKey) ??
    availableFields[0];

  if (selectedElementIds.length === 0 || !activeField) return null;

  const activeState = resolveField(
    activeField,
    masterPropertiesObject,
    resolvedPropertyStates,
  );

  if (!activeState) return null;

  return (
    <div
      className="quick-edit-widget"
      onKeyDown={(event) => {
        if (event.key === "Escape") setPickerOpen(false);
      }}
    >
      <div className="quick-edit-widget-heading">
        <span>Quick Edit</span>
        <span className="quick-edit-widget-heading-dot">·</span>
        <span className="quick-edit-widget-heading-property">
          {activeField.label}
        </span>
      </div>

      <div className="quick-edit-widget-row">
        <button
          type="button"
          className="quick-edit-widget-trigger"
          title="Choose property"
          aria-label={`Choose property, current: ${activeField.label}`}
          aria-expanded={pickerOpen}
          onClick={() => setPickerOpen((open) => !open)}
        >
          <QuickIcon name={activeField.key} />

          <svg
            className="quick-edit-widget-chevron"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2.5 4.5 6 8l3.5-3.5" />
          </svg>
        </button>

        <div className="quick-edit-widget-value">
          <input
            aria-label={activeField.label}
            {...PropertyInput.getPropertyInput(
              activeField.key,
              activeField.path,
              activeState.propertyState,
              activeState.inputType,
              selectedElementIds,
              (value) => onUpdate(activeField.path, value),
            )}
          />

          {activeField.unit && (
            <span className="quick-edit-widget-unit">{activeField.unit}</span>
          )}
        </div>

        <div
          className={`quick-edit-widget-menu ${pickerOpen ? "open" : ""}`}
          role="group"
          aria-label="Quick properties"
          aria-hidden={!pickerOpen}
        >
          {availableFields.map((field) => (
            <button
              type="button"
              key={field.key}
              className={`quick-edit-widget-option ${
                field.key === activeField.key ? "active" : ""
              }`}
              title={field.label}
              aria-label={field.label}
              aria-pressed={field.key === activeField.key}
              tabIndex={pickerOpen ? 0 : -1}
              onClick={() => {
                setSelectedKey(field.key);
                setPickerOpen(false);
              }}
            >
              <QuickIcon name={field.key} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
