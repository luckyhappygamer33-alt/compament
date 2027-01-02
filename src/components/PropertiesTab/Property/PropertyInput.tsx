import {
  deleteDrafts,
  setDrafts,
  useSelectionDraftStore,
} from "../../../store/selectionDraftStore";

import type { PropertyState } from "../SelectionProperties";

import "./PropertyInput.css";

interface PropertyInputProps {
  property: string;
  propertyPath: string[];
  propertyState: PropertyState<unknown>;
  inputValueType: string;
  selectedElementIds: string[];
  onUpdate: (newValue: unknown) => void;
  "aria-label"?: string;
}

type ParsedInput =
  | {
      valid: true;
      value: unknown;
    }
  | {
      valid: false;
    };

function parseInputValue(value: string, inputValueType: string): ParsedInput {
  if (inputValueType === "string")
    return {
      valid: true,
      value,
    };

  if (inputValueType === "number") {
    const normalizedValue = value.trim().replace(",", ".");
    const isValidNumber = /^[+-]?\d+(?:\.\d+)?$/.test(normalizedValue);

    if (!isValidNumber)
      return {
        valid: false,
      };

    return {
      valid: true,
      value: Number(normalizedValue),
    };
  }

  if (inputValueType === "boolean") {
    const normalizedValue = value.trim().toLowerCase();
    const isValidBoolean =
      normalizedValue === "true" || normalizedValue === "false";

    if (!isValidBoolean)
      return {
        valid: false,
      };

    return {
      valid: true,
      value: normalizedValue === "true",
    };
  }

  return {
    valid: false,
  };
}

function commitInputValue(
  value: unknown,
  inputKeys: string[],
  updateValue: (newValue: unknown) => void,
) {
  deleteDrafts(inputKeys);
  updateValue(value);
}

function storeSelectionDraft(value: string, inputKeys: string[]) {
  setDrafts(inputKeys, value);
}

export function PropertyInput({
  property,
  propertyPath,
  propertyState,
  inputValueType,
  selectedElementIds,
  onUpdate,
  "aria-label": ariaLabel,
}: PropertyInputProps) {
  const propertyKey = propertyPath.join(".");
  const inputKeys = selectedElementIds.map(
    (elementId) => `${elementId}:${propertyKey}`,
  );

  const commitedValue =
    propertyState.state === "same" ? String(propertyState.value) : "";

  const draftKey = inputKeys[0];
  const selectionDraft = useSelectionDraftStore((state) =>
    draftKey === undefined ? undefined : state.drafts.get(draftKey),
  );
  const value = selectionDraft ?? commitedValue;
  const placeholder = propertyState.state === "mixed" ? "--" : undefined;
  const disabled = propertyState.state === "not-common";
  const readOnly = property === "id" || property === "type";

  return (
    <input
      aria-label={ariaLabel}
      type="text"
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      onChange={(event) => {
        const inputValue = event.target.value;

        const parsedInput = parseInputValue(inputValue, inputValueType);

        if (parsedInput.valid) {
          commitInputValue(parsedInput.value, inputKeys, onUpdate);

          return;
        }

        storeSelectionDraft(inputValue, inputKeys);
      }}
    />
  );
}
