import {
  type PropertyBranch,
  type PropertyState,
  resolvePropertyState,
} from "../../SelectionProperties";

type ColorPropertyStates = {
  r: PropertyState<number>;
  g: PropertyState<number>;
  b: PropertyState<number>;
  a: PropertyState<number>;
};

type ColorPropertyWidgetProps = {
  propertyPath: string[];
  propertyValues: PropertyBranch;
  selectedElementsCount: number;
  updateProperty: (propertyPath: string[], newValue: unknown) => void;
};

function numberToHex(value: number) {
  const clampedValue = Math.max(0, Math.min(255, value));

  return Math.round(clampedValue).toString(16).padStart(2, "0");
}

function getColorValue(propertyStates: ColorPropertyStates) {
  if (
    propertyStates.r.state !== "same" ||
    propertyStates.g.state !== "same" ||
    propertyStates.b.state !== "same"
  ) {
    return undefined;
  }

  return (
    "#" +
    numberToHex(propertyStates.r.value) +
    numberToHex(propertyStates.g.value) +
    numberToHex(propertyStates.b.value)
  );
}

function getAlphaValue(propertyStates: ColorPropertyStates) {
  if (propertyStates.a.state !== "same") {
    return undefined;
  }

  return propertyStates.a.value;
}

function parseHexColor(value: string) {
  return {
    r: parseInt(value.slice(1, 3), 16),
    g: parseInt(value.slice(3, 5), 16),
    b: parseInt(value.slice(5, 7), 16),
  };
}

export function ColorPropertyWidget({
  propertyPath,
  propertyValues,
  selectedElementsCount,
  updateProperty,
}: ColorPropertyWidgetProps) {
  const resolveChannel = (channel: string) => {
    const node = propertyValues[channel];

    const values = Array.isArray(node)
      ? node.filter((value): value is number => typeof value === "number")
      : [];

    return resolvePropertyState(values, selectedElementsCount);
  };

  const colorPropertyStates: ColorPropertyStates = {
    r: resolveChannel("r"),
    g: resolveChannel("g"),
    b: resolveChannel("b"),
    a: resolveChannel("a"),
  };

  const colorValue = getColorValue(colorPropertyStates);
  const colorIsMixed = colorValue === undefined;

  const alphaValue = getAlphaValue(colorPropertyStates);
  const alphaIsMixed = alphaValue === undefined;

  return (
    <>
      <div className="property-row property-row-single">
        <label>color</label>

        <div className="color-input-wrapper">
          <input
            type="color"
            value={colorValue ?? "#000000"}
            onChange={(event) => {
              const color = parseHexColor(event.target.value);

              updateProperty(propertyPath, color);
            }}
          />

          {colorIsMixed && <div className="color-input-mixed-overlay" />}
        </div>
      </div>

      <div className="property-row property-row-single">
        <label>opacity</label>
        <input
          type="number"
          min={0}
          max={1}
          step={0.01}
          value={alphaValue ?? ""}
          placeholder={alphaIsMixed ? "--" : undefined}
          onChange={(event) => {
            if (event.target.value === "") return;

            updateProperty([...propertyPath, "a"], Number(event.target.value));
          }}
        />
      </div>
    </>
  );
}
