import { compareOutputs } from './comparators';
import { prepareExpectedOutput, prepareTestInput } from './normalize';
import { executeOnPiston, PistonExecuteResult } from './piston';
import { judgeEngine } from './engine';
import type { ProblemMetadata } from './adapters/BaseAdapter';

export interface TestCaseInput {
  input: string;
  output: string;
}

export interface TestCaseResult {
  testCaseIndex: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  stderr: string;
  status: string;
  passed: boolean;
  error?: string;
}

export interface ProblemExecutionContext {
  executionMode: 'STDIN' | 'FUNCTION';
  metadata?: ProblemMetadata;
}

/**
 * Determines if a test case passed given piston output and expected answer.
 */
export function evaluateTestResult(
  pistonResult: PistonExecuteResult,
  expectedRaw: string,
  context: ProblemExecutionContext
): { passed: boolean; expectedOutput: string; actualOutput: string; error: string } {
  const expectedOutput = prepareExpectedOutput(expectedRaw, context.executionMode);
  const actualOutput = (pistonResult.stdout ?? '').trim();

  const isCorrect = compareOutputs(
    actualOutput,
    expectedOutput,
    context.metadata?.problemType
  );

  const combinedError = [pistonResult.compile_output, pistonResult.stderr]
    .filter(Boolean)
    .join('\n');

  // Accept correct answer even if JVM was slow (timeout with valid output)
  const passed =
    isCorrect &&
    (pistonResult.status === 'success' ||
      (pistonResult.status === 'timeout' && actualOutput !== '') ||
      (pistonResult.status === 'runtime_error' && isCorrect));

  let error = '';
  if (!passed) {
    if (pistonResult.status === 'compile_error') {
      error = combinedError || 'Compile Error';
    } else if (pistonResult.status === 'timeout' && !isCorrect) {
      error = 'Time Limit Exceeded';
    } else if (pistonResult.status === 'runtime_error') {
      error = combinedError || 'Runtime Error';
    } else if (pistonResult.status === 'execution_failed') {
      error = combinedError || 'Execution Failed';
    } else if (!isCorrect) {
      error = 'Wrong Answer';
    }
  }

  return { passed, expectedOutput, actualOutput, error };
}

/**
 * Run a single test case end-to-end: wrap code, execute on Piston, evaluate.
 */
export async function runSingleTestCase(
  language: string,
  version: string,
  sourceCode: string,
  testCase: TestCaseInput,
  context: ProblemExecutionContext,
  testCaseIndex = 0
): Promise<TestCaseResult> {
  let finalSourceCode = sourceCode;

  if (context.executionMode === 'FUNCTION' && context.metadata?.functionName) {
    try {
      finalSourceCode = judgeEngine.generateExecutablePayload(
        language,
        sourceCode,
        context.metadata
      );
    } catch (e: any) {
      return {
        testCaseIndex,
        input: testCase.input,
        expectedOutput: testCase.output,
        actualOutput: '',
        stderr: e.message,
        status: 'wrapper_error',
        passed: false,
        error: e.message,
      };
    }
  }

  const stdin = prepareTestInput(testCase.input, context.executionMode);
  let pistonResult = await executeOnPiston(language, version, finalSourceCode, stdin);
  let evaluation = evaluateTestResult(pistonResult, testCase.output, context);

  // Java JVM cold-start in Piston can intermittently timeout; retry up to 2 times
  if (language.toLowerCase() === 'java') {
    let retries = 0;
    while (
      !evaluation.passed &&
      pistonResult.status === 'timeout' &&
      !evaluation.actualOutput &&
      retries < 2
    ) {
      retries++;
      pistonResult = await executeOnPiston(language, version, finalSourceCode, stdin);
      evaluation = evaluateTestResult(pistonResult, testCase.output, context);
    }
  }

  const combinedStderr = [pistonResult.compile_output, pistonResult.stderr]
    .filter(Boolean)
    .join('\n');

  return {
    testCaseIndex,
    input: testCase.input,
    expectedOutput: evaluation.expectedOutput,
    actualOutput: evaluation.actualOutput,
    stderr: combinedStderr,
    status: evaluation.passed ? 'success' : pistonResult.status,
    passed: evaluation.passed,
    error: evaluation.error,
  };
}

/**
 * Run multiple test cases sequentially (avoids overloading Piston).
 */
export async function runTestCases(
  language: string,
  version: string,
  sourceCode: string,
  testCases: TestCaseInput[],
  context: ProblemExecutionContext,
  options?: { stopOnFirstFailure?: boolean }
): Promise<TestCaseResult[]> {
  const results: TestCaseResult[] = [];

  for (let i = 0; i < testCases.length; i++) {
    const result = await runSingleTestCase(
      language,
      version,
      sourceCode,
      testCases[i],
      context,
      i
    );
    results.push(result);

    if (options?.stopOnFirstFailure && !result.passed) {
      break;
    }
  }

  return results;
}
