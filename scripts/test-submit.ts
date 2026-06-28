import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

process.env.MONGODB_URI = 'mongodb://localhost:27017/placement_app';

import connectDB from '../src/lib/db';
import CodingQuestion from '../src/models/CodingQuestion';
import { judgeEngine } from '../src/services/judge/engine';
import { compareOutputs } from '../src/services/judge/comparators';

const normalizeCP = (str: string) => {
    if (!str) return '';
    return str.replace(/[\\[\\],"']/g, ' ')
              .replace(/[^\\S\\r\\n]+/g, ' ')
              .split('\\n')
              .map(line => line.trim())
              .join('\\n')
              .trim();
};

async function testSubmit() {
    await mongoose.connect(process.env.MONGODB_URI);
    const problem = await CodingQuestion.findOne({ title: 'Two Sum' });
    if (!problem) {
        console.log("Problem not found!");
        process.exit(1);
    }

    const source_code = `
def twoSum(nums, target):
    seen = {}

    for i in range(len(nums)):
        complement = target - nums[i]

        if complement in seen:
            return [seen[complement], i]

        seen[nums[i]] = i

    return []
`;

    const finalSourceCode = judgeEngine.generateExecutablePayload('python', source_code, problem.metadata);

    const testCases = problem.testCases || [];
    for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const isFunctionMode = problem.executionMode === 'FUNCTION';
        const normalizedInput = isFunctionMode ? tc.input : normalizeCP(tc.input);
        const expectedNormalized = isFunctionMode ? tc.output : normalizeCP(tc.output);

        const payload = {
            language: 'python',
            version: '3.10.0', // Standard python piston version
            files: [{ name: 'main', content: finalSourceCode }],
            stdin: normalizedInput,
            run_timeout: 3000,
            compile_timeout: 10000,
        };

        const response = await fetch('http://127.0.0.1:2000/api/v2/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        const stdout = data.run?.stdout || '';
        const stderr = data.run?.stderr || '';
        
        const isCorrect = compareOutputs(stdout, expectedNormalized, problem.metadata?.problemType);

        console.log(`Test Case ${i+1}:`);
        console.log(`  Input: ${JSON.stringify(normalizedInput)}`);
        console.log(`  Expected: ${JSON.stringify(expectedNormalized)}`);
        console.log(`  Actual: ${JSON.stringify(stdout.trim())}`);
        console.log(`  Stderr: ${stderr}`);
        console.log(`  Correct: ${isCorrect}`);
    }
    
    process.exit(0);
}

testSubmit();
