import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import CodingQuestion from '@/models/CodingQuestion';
import CodingSubmission from '@/models/CodingSubmission';
import { verifyAuth } from '@/lib/auth';
import { runTestCases } from '@/services/judge/evaluate';

export async function POST(req: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized. Please login again.' }, { status: 401 });
    }

    const { problemId, language, version, source_code } = await req.json();

    if (!problemId || !language || !version || !source_code) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await connectDB();

    const existingSubmission = await CodingSubmission.findOne({
      user: session.userId,
      problem: problemId,
      status: 'Accepted',
    });

    if (existingSubmission) {
      return NextResponse.json(
        { error: 'You have already successfully solved this problem!' },
        { status: 400 }
      );
    }

    const problem = await CodingQuestion.findById(problemId);
    if (!problem) {
      return NextResponse.json({ error: 'Problem not found' }, { status: 404 });
    }

    let testCases = [...(problem.testCases || [])];
    if (problem.hiddenTestCases?.length > 0) {
      testCases = [...testCases, ...problem.hiddenTestCases];
    }
    if (testCases.length === 0) {
      testCases = [{ input: problem.sampleInput || '', output: problem.sampleOutput || '' }];
    }

    const context = {
      executionMode: (problem.executionMode || 'STDIN') as 'STDIN' | 'FUNCTION',
      metadata: problem.metadata,
    };

    const results = await runTestCases(
      language,
      version,
      source_code,
      testCases,
      context,
      { stopOnFirstFailure: true }
    );

    const passedTestCases = results.filter((r) => r.passed).length;
    let finalStatus = 'Accepted';

    const firstFailure = results.find((r) => !r.passed);
    if (firstFailure) {
      if (firstFailure.status === 'compile_error' || firstFailure.stderr?.includes('Compile')) {
        finalStatus = 'Compile Error';
      } else if (firstFailure.status === 'timeout') {
        finalStatus = 'Time Limit Exceeded';
      } else if (firstFailure.status === 'runtime_error') {
        finalStatus = 'Runtime Error';
      } else if (firstFailure.status === 'wrapper_error') {
        finalStatus = 'Compile Error';
      } else {
        finalStatus = 'Wrong Answer';
      }
    }

    const submission = await CodingSubmission.create({
      user: session.userId,
      problem: problemId,
      language,
      code: source_code,
      status: finalStatus,
      passedTestCases,
      totalTestCases: testCases.length,
      errorDetails: firstFailure?.error || firstFailure?.stderr || '',
    });

    return NextResponse.json({
      submissionId: submission._id,
      status: finalStatus,
      passedTestCases,
      totalTestCases: testCases.length,
      results,
    });
  } catch (error: any) {
    console.error('Submit code error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
