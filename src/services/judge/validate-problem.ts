import type { ProblemMetadata } from './adapters/BaseAdapter';
import { judgeEngine } from './engine';
import {
  countExpectedInputLines,
  looksLikeCodeSnippet,
  normalizeParamType,
} from './param-parsers';

export interface ValidationIssue {
  field: string;
  message: string;
}

export interface ProblemValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  sanitized?: Record<string, unknown>;
}

function normalizeTopics(topics: unknown): string[] {
  if (Array.isArray(topics)) {
    return topics.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof topics === 'string') {
    return topics.split(',').map((t) => t.trim()).filter(Boolean);
  }
  return [];
}

function normalizeTestCaseLines(input: string): string {
  return (input || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .trim();
}

function validateTestCase(
  tc: { input?: string; output?: string },
  index: number,
  label: string,
  executionMode: string,
  metadata?: ProblemMetadata
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const input = (tc.input ?? '').trim();
  const output = (tc.output ?? '').trim();

  if (!input) {
    issues.push({ field: `${label}[${index}].input`, message: 'Input is required' });
  }
  if (!output) {
    issues.push({ field: `${label}[${index}].output`, message: 'Expected output is required' });
  }

  if (looksLikeCodeSnippet(input) || looksLikeCodeSnippet(output)) {
    issues.push({
      field: `${label}[${index}]`,
      message:
        'Test case looks like source code. For FUNCTION mode use one JSON value per parameter line (e.g. "[2,7,11,15]\\n9").',
    });
  }

  if (executionMode === 'FUNCTION' && metadata?.parameters?.length) {
    const lines = input.split('\n').filter((l) => l.trim() !== '');
    const expectedLines = countExpectedInputLines(metadata);
    if (lines.length !== expectedLines) {
      issues.push({
        field: `${label}[${index}].input`,
        message: `FUNCTION mode expects ${expectedLines} line(s) of input (one per parameter), got ${lines.length}.`,
      });
    }
  }

  return issues;
}

export function sanitizeCodingQuestion(body: Record<string, unknown>): Record<string, unknown> {
  const sanitized = { ...body };

  sanitized.topics = normalizeTopics(body.topics);
  sanitized.executionMode = body.executionMode === 'FUNCTION' ? 'FUNCTION' : 'STDIN';

  const sanitizeCases = (cases: unknown) => {
    if (!Array.isArray(cases)) return [];
    return cases
      .filter((tc) => tc && typeof tc === 'object')
      .map((tc: any) => ({
        input: normalizeTestCaseLines(tc.input ?? ''),
        output: (tc.output ?? '').trim(),
      }))
      .filter((tc) => tc.input && tc.output);
  };

  sanitized.testCases = sanitizeCases(body.testCases);
  sanitized.hiddenTestCases = sanitizeCases(body.hiddenTestCases);

  if (sanitized.executionMode === 'FUNCTION' && sanitized.metadata) {
    const meta = sanitized.metadata as ProblemMetadata;
    if (meta.parameters) {
      meta.parameters = meta.parameters.map((p) => ({
        name: (p.name || '').trim(),
        type: (p.type || 'string').trim(),
      }));
    }
    if (meta.functionName) {
      meta.functionName = meta.functionName.trim();
    }
    if (meta.returnType) {
      meta.returnType = meta.returnType.trim();
    }
    sanitized.metadata = meta;
  } else if (sanitized.executionMode === 'STDIN') {
    sanitized.metadata = undefined;
  }

  if (sanitized.difficulty && typeof sanitized.difficulty === 'string') {
    const d = sanitized.difficulty.charAt(0).toUpperCase() + sanitized.difficulty.slice(1).toLowerCase();
    sanitized.difficulty = ['Easy', 'Medium', 'Hard'].includes(d) ? d : 'Medium';
  }

  return sanitized;
}

export function validateCodingQuestion(body: Record<string, unknown>): ProblemValidationResult {
  const issues: ValidationIssue[] = [];
  const sanitized = sanitizeCodingQuestion(body);

  if (!sanitized.title || String(sanitized.title).trim() === '') {
    issues.push({ field: 'title', message: 'Title is required' });
  }

  if (!sanitized.description || String(sanitized.description).trim() === '') {
    issues.push({ field: 'description', message: 'Description is required' });
  }

  const testCases = (sanitized.testCases as any[]) || [];
  if (testCases.length === 0) {
    issues.push({ field: 'testCases', message: 'At least one visible test case is required' });
  }

  const executionMode = String(sanitized.executionMode || 'STDIN');

  if (executionMode === 'FUNCTION') {
    const meta = sanitized.metadata as ProblemMetadata | undefined;
    if (!meta?.functionName) {
      issues.push({ field: 'metadata.functionName', message: 'Function name is required for FUNCTION mode' });
    }
    if (!meta?.returnType) {
      issues.push({ field: 'metadata.returnType', message: 'Return type is required for FUNCTION mode' });
    }
    if (!meta?.parameters?.length) {
      issues.push({ field: 'metadata.parameters', message: 'At least one parameter is required for FUNCTION mode' });
    } else {
      meta!.parameters.forEach((p, i) => {
        if (!p.name) issues.push({ field: `metadata.parameters[${i}].name`, message: 'Parameter name required' });
        if (!p.type) issues.push({ field: `metadata.parameters[${i}].type`, message: 'Parameter type required' });
        else if (normalizeParamType(p.type) === 'unknown') {
          issues.push({
            field: `metadata.parameters[${i}].type`,
            message: `Unsupported type "${p.type}". Use int, string, int[], bool, float, ListNode.`,
          });
        }
      });
    }

    // Verify wrapper generation for core languages
    const languages = ['python', 'javascript', 'java', 'c++', 'go', 'csharp', 'php'];
    const stubCode = generateStubCode(meta!);
    for (const lang of languages) {
      try {
        judgeEngine.generateExecutablePayload(lang, stubCode, meta!);
      } catch (e: any) {
        issues.push({
          field: 'metadata',
          message: `Wrapper generation failed for ${lang}: ${e.message}`,
        });
      }
    }
  }

  testCases.forEach((tc, i) => {
    issues.push(...validateTestCase(tc, i, 'testCases', executionMode, sanitized.metadata as ProblemMetadata));
  });

  const hiddenCases = (sanitized.hiddenTestCases as any[]) || [];
  hiddenCases.forEach((tc, i) => {
    issues.push(...validateTestCase(tc, i, 'hiddenTestCases', executionMode, sanitized.metadata as ProblemMetadata));
  });

  return {
    valid: issues.length === 0,
    issues,
    sanitized,
  };
}

function generateStubCode(meta: ProblemMetadata): string {
  const params = (meta.parameters || []).map((p) => p.name).join(', ');
  return `def ${meta.functionName}(${params}):\n    return None`;
}
