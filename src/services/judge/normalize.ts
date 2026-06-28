/**
 * Normalizes competitive-programming style STDIN/STDOUT for comparison.
 * Used only when executionMode is STDIN (not FUNCTION).
 */
export function normalizeCP(str: string): string {
  if (!str) return '';
  return str
    .replace(/[\[\],"']/g, ' ')
    .replace(/[^\S\r\n]+/g, ' ')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .trim();
}

/**
 * Prepares stdin for a test case based on execution mode.
 */
export function prepareTestInput(
  rawInput: string,
  executionMode: 'STDIN' | 'FUNCTION' = 'STDIN'
): string {
  if (executionMode === 'FUNCTION') {
    return rawInput ?? '';
  }
  return normalizeCP(rawInput);
}

/**
 * Prepares expected output for comparison based on execution mode.
 */
export function prepareExpectedOutput(
  rawOutput: string,
  executionMode: 'STDIN' | 'FUNCTION' = 'STDIN'
): string {
  if (executionMode === 'FUNCTION') {
    return (rawOutput ?? '').trim();
  }
  return normalizeCP(rawOutput);
}
