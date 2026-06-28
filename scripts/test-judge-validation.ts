/**
 * Validates problem structure and runs Two Sum execution tests.
 * Run: npx tsx scripts/test-judge-validation.ts
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { validateCodingQuestion } from '../src/services/judge/validate-problem';
import { runTestCases } from '../src/services/judge/evaluate';

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const TWO_SUM_PYTHON = `
def twoSum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        if target - num in seen:
            return [seen[target - num], i]
        seen[num] = i
    return []
`;

async function main() {
  console.log('\n========== VALIDATION & EXECUTION TESTS ==========\n');

  // 1. Valid FUNCTION problem
  const validProblem = {
    title: 'Two Sum Test',
    difficulty: 'Easy',
    topics: ['Array'],
    description: 'Find two indices.',
    executionMode: 'FUNCTION',
    metadata: {
      functionName: 'twoSum',
      returnType: 'int[]',
      problemType: 'ARRAY',
      parameters: [
        { name: 'nums', type: 'int[]' },
        { name: 'target', type: 'int' },
      ],
    },
    testCases: [{ input: '[2,7,11,15]\n9', output: '[0,1]' }],
    hiddenTestCases: [{ input: '[3,3]\n6', output: '[0,1]' }],
  };

  const validResult = validateCodingQuestion(validProblem);
  console.log(`Valid problem structure: ${validResult.valid ? 'PASS' : 'FAIL'}`);
  if (!validResult.valid) {
    validResult.issues.forEach((i) => console.log(`  - ${i.message}`));
  }

  // 2. Invalid problem (code in test cases - like bad AI output)
  const invalidProblem = {
    ...validProblem,
    testCases: [{ input: 'int[] nums = [1,2,3];', output: 'return [0,1];' }],
  };
  const invalidResult = validateCodingQuestion(invalidProblem);
  console.log(`Reject code-like test cases: ${!invalidResult.valid ? 'PASS' : 'FAIL'}`);
  if (invalidResult.valid) console.log('  Expected rejection');

  // 3. Execute against DB Two Sum
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/placement_app';
  await mongoose.connect(uri);
  const twoSum = await mongoose.connection.db.collection('codingquestions').findOne({ title: 'Two Sum' });

  if (twoSum) {
    const allCases = [...(twoSum.testCases || []), ...(twoSum.hiddenTestCases || [])];
    const results = await runTestCases(
      'python',
      '3.10.0',
      TWO_SUM_PYTHON,
      allCases,
      { executionMode: 'FUNCTION', metadata: twoSum.metadata }
    );
    const passed = results.every((r) => r.passed);
    console.log(`Two Sum Python (visible+hidden): ${passed ? 'PASS' : 'FAIL'} (${results.filter((r) => r.passed).length}/${results.length})`);
    if (!passed) {
      const fail = results.find((r) => !r.passed)!;
      console.log(`  Expected: ${fail.expectedOutput}, Actual: ${fail.actualOutput}, Error: ${fail.error}`);
    }
  } else {
    console.log('Two Sum not in DB - skipped execution test');
  }

  await mongoose.disconnect();
  const allPass = validResult.valid && !invalidResult.valid;
  console.log(`\nOverall: ${allPass ? 'PASS' : 'FAIL'}\n`);
  process.exit(allPass ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
