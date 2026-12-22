import type { Element } from "../../types/schema";

export {
  type PropertyLeaf,
  type PropertyNode,
  type PropertyBranch,
  type PropertyState,
  collectSelectionProperties,
  resolvePropertyState,
  getPropertyValueType,
};

type PropertyLeaf = unknown[];
type PropertyNode = PropertyLeaf | PropertyBranch;

type PropertyBranch = {
  [property: string]: PropertyNode;
};

type PropertyState<T> =
  | { state: "same"; value: T }
  | { state: "mixed" }
  | { state: "not-common" };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function collectPropertiesLevel(values: readonly unknown[]): PropertyBranch {
  const collected = new Map<string, unknown[]>();

  for (const object of values.filter(isObject)) {
    for (const [property, value] of Object.entries(object)) {
      let propertyValues = collected.get(property);

      if (!propertyValues) {
        propertyValues = [];
        collected.set(property, propertyValues);
      }

      propertyValues.push(value);
    }
  }

  const level: PropertyBranch = {};

  for (const [property, propertyValues] of collected) {
    const nonNullableValues = propertyValues.filter(
      (value) => value !== null && value !== undefined,
    );

    const isBranch =
      nonNullableValues.length > 0 && nonNullableValues.every(isObject);

    level[property] = isBranch
      ? collectPropertiesLevel(nonNullableValues)
      : propertyValues;
  }
  return level;
}

function collectSelectionProperties(
  elements: readonly Element[],
): PropertyBranch {
  return collectPropertiesLevel(elements);
}

function resolvePropertyState<T>(
  values: readonly T[],
  selectedElementsCount: number,
): PropertyState<T> {
  if (values.length === 0 || values.length !== selectedElementsCount) {
    return { state: "not-common" };
  }

  const firstValue = values[0]!;

  const allValuesAreSame = values.every((value) =>
    Object.is(value, firstValue),
  );

  if (!allValuesAreSame) {
    return { state: "mixed" };
  }

  return {
    state: "same",
    value: firstValue,
  };
}

function getPropertyValueType(values: PropertyLeaf): string {
  return typeof values.find((value) => value !== null && value !== undefined);
}
