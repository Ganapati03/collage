import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import CodingQuestion from '@/models/CodingQuestion';
import CodingSubmission from '@/models/CodingSubmission';
import { verifyAuth } from '@/lib/auth';

const PISTON_URL = process.env.PISTON_URL || 'http://127.0.0.1:2000';

const normalizeCP = (str: string) => {
    if (!str) return '';
    return str.replace(/[\\[\\],"']/g, ' ')
              .replace(/[^\\S\\r\\n]+/g, ' ') // Collapse multiple spaces/tabs but NOT newlines
              .split('\\n')
              .map(line => line.trim()) // Trim each line
              .join('\\n')
              .trim();
};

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

        // Prevent duplicate "Accepted" submissions
        const existingSubmission = await CodingSubmission.findOne({
            user: session.userId,
            problem: problemId,
            status: 'Accepted'
        });

        if (existingSubmission) {
            return NextResponse.json({ error: 'You have already successfully solved this problem!' }, { status: 400 });
        }

        // 1. Fetch the problem to get all test cases
        const problem = await CodingQuestion.findById(problemId);
        if (!problem) {
            return NextResponse.json({ error: 'Problem not found' }, { status: 404 });
        }

        // Use testCases from the problem, fallback to sampleInput/sampleOutput if none exist
        const testCases = problem.testCases && problem.testCases.length > 0 
            ? problem.testCases 
            : [{ input: problem.sampleInput || '', output: problem.sampleOutput || '' }];
        
        let passedTestCases = 0;
        let finalStatus = 'Accepted';
        let firstErrorMsg = '';

        const results = [];

        // 2. Iterate through all test cases sequentially
        // For production with many users, we could parallelize this, 
        // but sequential prevents overloading local Piston Docker on small servers.
        for (let i = 0; i < testCases.length; i++) {
            const tc = testCases[i];
            const normalizedInput = normalizeCP(tc.input);
            const expectedNormalized = normalizeCP(tc.output);

            const payload = {
                language,
                version,
                files: [{ content: source_code }],
                stdin: normalizedInput,
                run_timeout: 3000,
                compile_timeout: 10000,
            };

            const response = await fetch(`${PISTON_URL}/api/v2/execute`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                finalStatus = 'Error';
                firstErrorMsg = 'Piston execution API failed';
                break;
            }

            const data = await response.json();
            const stdout = data.run?.stdout || '';
            const stderr = data.run?.stderr || '';
            const compileOutput = data.compile?.stderr || data.compile?.stdout || '';
            const runCode = data.run?.code;
            const runSignal = data.run?.signal;

            const actualNormalized = normalizeCP(stdout);
            const isCorrect = actualNormalized === expectedNormalized;

            let tcStatus = 'success';
            if (compileOutput && !isCorrect) {
                tcStatus = 'compile_error';
            } else if (runCode !== 0 && runSignal === 'SIGKILL') {
                tcStatus = 'timeout';
            } else if (runCode !== 0) {
                tcStatus = 'runtime_error';
            }

            // Forgive stderr/warnings if stdout perfectly matched
            const passed = isCorrect && (tcStatus === 'success' || tcStatus === 'timeout' || tcStatus === 'compile_error' || tcStatus === 'runtime_error');

            results.push({
                testCaseIndex: i,
                passed,
                status: passed ? 'success' : tcStatus,
                actualOutput: stdout.trim(),
                expectedOutput: expectedNormalized,
                error: passed ? '' : (stderr || compileOutput)
            });

            if (passed) {
                passedTestCases++;
            } else {
                // Determine failure reason
                if (tcStatus === 'compile_error') finalStatus = 'Compile Error';
                else if (tcStatus === 'timeout' && !isCorrect) finalStatus = 'Time Limit Exceeded';
                else if (tcStatus === 'runtime_error') finalStatus = 'Runtime Error';
                else finalStatus = 'Wrong Answer';
                
                firstErrorMsg = stderr || compileOutput;
                break; // Stop evaluating further test cases on first failure (short-circuit)
            }
        }

        // 3. Save the submission to DB
        const submission = await CodingSubmission.create({
            user: session.userId,
            problem: problemId,
            language,
            code: source_code,
            status: finalStatus,
            passedTestCases,
            totalTestCases: testCases.length,
            errorDetails: firstErrorMsg
        });

        // Return final report
        return NextResponse.json({
            submissionId: submission._id,
            status: finalStatus,
            passedTestCases,
            totalTestCases: testCases.length,
            results
        }, { status: 200 });

    } catch (error: any) {
        console.error('Submit code error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
