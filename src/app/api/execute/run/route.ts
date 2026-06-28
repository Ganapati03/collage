import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import CodingQuestion from '@/models/CodingQuestion';
import { judgeEngine } from '@/services/judge/engine';
import { evaluateTestResult } from '@/services/judge/evaluate';
import { prepareTestInput } from '@/services/judge/normalize';
import { executeOnPiston } from '@/services/judge/piston';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      language,
      version,
      source_code,
      stdin,
      problemId,
      expectedOutput,
      executionMode,
    } = body;

    if (!source_code || source_code.trim() === '') {
      return NextResponse.json(
        {
          status: 'execution_failed',
          stdout: '',
          stderr: 'Source code cannot be empty',
          compile_output: '',
          passed: false,
          time: '0',
          memory: '0',
        },
        { status: 400 }
      );
    }

    try {
      judgeEngine.validateSecurityLimits(source_code, stdin);
    } catch (e: any) {
      return NextResponse.json({
        status: 'execution_failed',
        stdout: '',
        stderr: e.message,
        compile_output: '',
        passed: false,
        time: '0',
        memory: '0',
      }, { status: 400 });
    }

    if (!language || !version) {
      return NextResponse.json({
        status: 'execution_failed',
        stdout: '',
        stderr: 'Language and version must be provided',
        compile_output: '',
        passed: false,
        time: '0',
        memory: '0',
      }, { status: 400 });
    }

    let finalSourceCode = source_code;
    let resolvedExecutionMode: 'STDIN' | 'FUNCTION' = executionMode || 'STDIN';
    let resolvedMetadata: any = undefined;
    let resolvedExpected = expectedOutput;

    if (problemId) {
      await connectDB();
      const problem = await CodingQuestion.findById(problemId);
      if (problem) {
        resolvedExecutionMode = problem.executionMode || resolvedExecutionMode;
        resolvedMetadata = problem.metadata;

        if (problem.executionMode === 'FUNCTION' && problem.metadata) {
          try {
            finalSourceCode = judgeEngine.generateExecutablePayload(
              language,
              source_code,
              problem.metadata
            );
          } catch (e: any) {
            return NextResponse.json({
              status: 'execution_failed',
              stdout: '',
              stderr: e.message,
              compile_output: '',
              passed: false,
              time: '0',
              memory: '0',
            });
          }
        }
      }
    }

    const preparedStdin = prepareTestInput(stdin ?? '', resolvedExecutionMode);
    const pistonResult = await executeOnPiston(
      language,
      version,
      finalSourceCode,
      preparedStdin
    );

    let passed: boolean | undefined;
    let expectedNormalized: string | undefined;

    if (resolvedExpected != null && resolvedExpected !== '') {
      const evaluation = evaluateTestResult(pistonResult, resolvedExpected, {
        executionMode: resolvedExecutionMode,
        metadata: resolvedMetadata,
      });
      passed = evaluation.passed;
      expectedNormalized = evaluation.expectedOutput;
    }

    return NextResponse.json({
      stdout: pistonResult.stdout,
      stderr: pistonResult.stderr,
      compile_output: pistonResult.compile_output,
      status: pistonResult.status,
      passed,
      expectedOutput: expectedNormalized,
      actualOutput: pistonResult.stdout?.trim() ?? '',
      time: pistonResult.time,
      memory: pistonResult.memory,
    });
  } catch (error: any) {
    console.error('Piston Route Error:', error);
    return NextResponse.json({
      stdout: '',
      stderr: `Internal Server Error: ${error.message}`,
      compile_output: '',
      passed: false,
      status: 'execution_failed',
      time: '0',
      memory: '0',
    });
  }
}
