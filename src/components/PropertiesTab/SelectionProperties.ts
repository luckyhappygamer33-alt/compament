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

function sharePropertyLeaf(
  values: PropertyLeaf,
  previousNode: PropertyNode | undefined,
): PropertyLeaf {
  if (
    Array.isArray(previousNode) &&
    values.length === previousNode.length &&
    values.every((value, index) => Object.is(value, previousNode[index]))
  ) {
    return previousNode;
  }

  return values;
}

function collectPropertiesLevel(
  values: readonly unknown[],
  previousLevel?: PropertyBranch,
): PropertyBranch {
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

    const previousNode = previousLevel?.[property];

    if (isBranch) {
      const previousBranch =
        previousNode && !Array.isArray(previousNode) ? previousNode : undefined;

      level[property] = collectPropertiesLevel(
        nonNullableValues,
        previousBranch,
      );
    } else {
      level[property] = sharePropertyLeaf(propertyValues, previousNode);
    }
  }

  if (previousLevel) {
    const keys = Object.keys(level);
    const previousKeys = Object.keys(previousLevel);

    if (
      keys.length === previousKeys.length &&
      keys.every(
        (key, index) =>
          key === previousKeys[index] && level[key] === previousLevel[key],
      )
    ) {
      return previousLevel;
    }
  }

  return level;
}

let previousElements: readonly Element[] | undefined;
let cahcedSelectionProperties: PropertyBranch = {};

function collectSelectionProperties(
  elements: readonly Element[],
): PropertyBranch {
  if (elements === previousElements) return collectPropertiesLevel(elements);

  cahcedSelectionProperties = collectPropertiesLevel(
    elements,
    cahcedSelectionProperties,
  );

  previousElements = elements;

  return cahcedSelectionProperties;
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
