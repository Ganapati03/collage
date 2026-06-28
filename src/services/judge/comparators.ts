/**
 * Compares program stdout against expected output with JSON-aware deep equality.
 */
export function compareOutputs(
  actualStr: string,
  expectedStr: string,
  problemType?: string
): boolean {
  if (actualStr == null || expectedStr == null) return false;

  const actual = actualStr.trim();
  const expected = expectedStr.trim();

  if (!actual && !expected) return true;
  if (!actual || !expected) return false;

  // 1. Strict equality
  if (actual === expected) return true;

  // 2. JSON deep comparison (handles [0,1] vs [0, 1], etc.)
  const actualJson = tryParseJson(actual);
  const expectedJson = tryParseJson(expected);

  if (actualJson !== undefined && expectedJson !== undefined) {
    return deepEqual(actualJson, expectedJson, problemType);
  }

  // 3. Problem-type specific strategies
  if (problemType === 'FLOAT_TOLERANCE') {
    return compareFloats(actual, expected);
  }

  if (problemType === 'ORDER_INSENSITIVE') {
    const a = actual.split(',').map((s) => s.trim()).sort();
    const b = expected.split(',').map((s) => s.trim()).sort();
    return JSON.stringify(a) === JSON.stringify(b);
  }

  // 4. Normalize whitespace and array formatting
  const normActual = normalizeForComparison(actual);
  const normExpected = normalizeForComparison(expected);
  if (normActual === normExpected) return true;

  // 5. Numeric comparison for scalar outputs
  if (isNumeric(actual) && isNumeric(expected)) {
    return Math.abs(parseFloat(actual) - parseFloat(expected)) < 1e-5;
  }

  return false;
}

function tryParseJson(str: string): unknown | undefined {
  try {
    return JSON.parse(str);
  } catch {
    // Try normalizing array spacing then parse again
    try {
      const normalized = str.replace(/,\s+/g, ',').replace(/\[\s+/g, '[').replace(/\s+\]/g, ']');
      return JSON.parse(normalized);
    } catch {
      return undefined;
    }
  }
}

function normalizeForComparison(str: string): string {
  return str
    .replace(/\s+/g, ' ')
    .replace(/,\s+/g, ',')
    .replace(/\[\s+/g, '[')
    .replace(/\s+\]/g, ']')
    .trim();
}

function isNumeric(str: string): boolean {
  return str !== '' && !isNaN(Number(str));
}

function deepEqual(actual: unknown, expected: unknown, problemType?: string): boolean {
  if (actual === expected) return true;

  if (typeof actual === 'number' && typeof expected === 'number') {
    return Math.abs(actual - expected) < 1e-5;
  }

  if (actual == null || expected == null) return false;

  if (Array.isArray(actual) && Array.isArray(expected)) {
    if (actual.length !== expected.length) return false;

    if (problemType === 'ORDER_INSENSITIVE') {
      const sortedA = [...actual].sort(compareSortValues);
      const sortedB = [...expected].sort(compareSortValues);
      for (let i = 0; i < sortedA.length; i++) {
        if (!deepEqual(sortedA[i], sortedB[i], problemType)) return false;
      }
      return true;
    }

    for (let i = 0; i < actual.length; i++) {
      if (!deepEqual(actual[i], expected[i], problemType)) return false;
    }
    return true;
  }

  if (typeof actual === 'object' && typeof expected === 'object') {
    const keysA = Object.keys(actual as object);
    const keysB = Object.keys(expected as object);
    if (keysA.length !== keysB.length) return false;
    for (const key of keysA) {
      if (
        !keysB.includes(key) ||
        !deepEqual(
          (actual as Record<string, unknown>)[key],
          (expected as Record<string, unknown>)[key],
          problemType
        )
      ) {
        return false;
      }
    }
    return true;
  }

  return String(actual) === String(expected);
}

function compareSortValues(a: unknown, b: unknown): number {
  const sa = JSON.stringify(a);
  const sb = JSON.stringify(b);
  return sa < sb ? -1 : sa > sb ? 1 : 0;
}

function compareFloats(actual: string, expected: string): boolean {
  const a = parseFloat(actual);
  const e = parseFloat(expected);
  if (isNaN(a) || isNaN(e)) return false;
  return Math.abs(a - e) < 1e-5;
}
