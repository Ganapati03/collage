/**
 * Multi-language judge integration test.
 * Run: npx tsx scripts/test-judge-all-langs.ts
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { judgeEngine } from '../src/services/judge/engine';
import { runTestCases } from '../src/services/judge/evaluate';

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const PISTON_RUNTIMES: Record<string, string> = {
  python: '3.10.0',
  javascript: '18.15.0',
  java: '15.0.2',
  'c++': '10.2.0',
  c: '10.2.0',
  csharp: '6.12.0',
  go: '1.16.2',
  php: '8.2.3',
};

const TWO_SUM_SOLUTIONS: Record<string, string> = {
  python: `
def twoSum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        if target - num in seen:
            return [seen[target - num], i]
        seen[num] = i
    return []
`,
  javascript: `
function twoSum(nums, target) {
    const seen = {};
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (seen[complement] !== undefined) return [seen[complement], i];
        seen[nums[i]] = i;
    }
    return [];
}
`,
  java: `
class Solution {
    public int[] twoSum(int[] nums, int target) {
        java.util.Map<Integer, Integer> seen = new java.util.HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                return new int[]{seen.get(complement), i};
            }
            seen.put(nums[i], i);
        }
        return new int[]{};
    }
}
`,
  'c++': `
class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> seen;
        for (int i = 0; i < nums.size(); i++) {
            int complement = target - nums[i];
            if (seen.count(complement)) return {seen[complement], i};
            seen[nums[i]] = i;
        }
        return {};
    }
};
`,
  c: `
// C STDIN mode fallback test - not FUNCTION for twoSum in C
int main() { return 0; }
`,
  csharp: `
class Solution {
    public int[] twoSum(int[] nums, int target) {
        var seen = new System.Collections.Generic.Dictionary<int, int>();
        for (int i = 0; i < nums.Length; i++) {
            int complement = target - nums[i];
            if (seen.ContainsKey(complement)) return new int[] { seen[complement], i };
            seen[nums[i]] = i;
        }
        return new int[] {};
    }
}
`,
  go: `
func twoSum(nums []int, target int) []int {
    seen := make(map[int]int)
    for i, num := range nums {
        if j, ok := seen[target-num]; ok {
            return []int{j, i}
        }
        seen[num] = i
    }
    return []int{}
}
`,
  php: `
class Solution {
    function twoSum($nums, $target) {
        $seen = [];
        foreach ($nums as $i => $num) {
            $complement = $target - $num;
            if (isset($seen[$complement])) return [$seen[$complement], $i];
            $seen[$num] = $i;
        }
        return [];
    }
}
`,
};

const FIB_SOLUTIONS: Record<string, string> = {
  python: `def fib(n):\n    if n <= 1: return 0\n    a, b = 0, 1\n    for _ in range(2, n): a, b = b, a + b\n    return b`,
  javascript: `function fib(n) {\n    if (n <= 1) return 0;\n    let a = 0, b = 1;\n    for (let i = 2; i < n; i++) { const t = a + b; a = b; b = t; }\n    return b;\n}`,
  java: `class Solution {\n    public int fib(int n) {\n        if (n <= 1) return 0;\n        int a = 0, b = 1;\n        for (int i = 2; i < n; i++) { int t = a + b; a = b; b = t; }\n        return b;\n    }\n}`,
  'c++': `class Solution {\npublic:\n    int fib(int n) {\n        if (n <= 1) return 0;\n        int a = 0, b = 1;\n        for (int i = 2; i < n; i++) { int t = a + b; a = b; b = t; }\n        return b;\n    }\n};`,
  csharp: `class Solution {\n    public int fib(int n) {\n        if (n <= 1) return 0;\n        int a = 0, b = 1;\n        for (int i = 2; i < n; i++) { int t = a + b; a = b; b = t; }\n        return b;\n    }\n}`,
  go: `func fib(n int) int {\n    if n <= 1 { return 0 }\n    a, b := 0, 1\n    for i := 2; i < n; i++ { a, b = b, a+b }\n    return b\n}`,
  php: `class Solution {\n    function fib($n) {\n        if ($n <= 1) return 0;\n        $a = 0; $b = 1;\n        for ($i = 2; $i < $n; $i++) { $t = $a + $b; $a = $b; $b = $t; }\n        return $b;\n    }\n}`,
};

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/placement_app';
  await mongoose.connect(uri);

  const CodingQuestion = mongoose.connection.collection('codingquestions');
  const twoSum = await CodingQuestion.findOne({ title: 'Two Sum' });
  const fib = await CodingQuestion.findOne({ title: 'Fibonacci Sequence' });

  if (!twoSum || !fib) {
    console.error('Required problems not found in DB');
    process.exit(1);
  }

  const languages = Object.keys(PISTON_RUNTIMES).filter((l) => l !== 'c');
  const summary: { lang: string; problem: string; passed: boolean; detail: string }[] = [];

  console.log('\n========== JUDGE MULTI-LANGUAGE TEST ==========\n');

  for (const lang of languages) {
    const version = PISTON_RUNTIMES[lang];

    // Test Two Sum
    if (TWO_SUM_SOLUTIONS[lang] && lang !== 'c') {
      const allCases = [
        ...(twoSum.testCases || []),
        ...(twoSum.hiddenTestCases || []),
      ];
      const results = await runTestCases(
        lang,
        version,
        TWO_SUM_SOLUTIONS[lang],
        allCases,
        { executionMode: 'FUNCTION', metadata: twoSum.metadata }
      );
      const allPassed = results.every((r) => r.passed);
      summary.push({
        lang,
        problem: 'Two Sum (visible + hidden)',
        passed: allPassed,
        detail: allPassed
          ? `${results.length}/${results.length} cases`
          : results.find((r) => !r.passed)?.error || results.find((r) => !r.passed)?.stderr || 'failed',
      });
      console.log(
        `${allPassed ? '✅' : '❌'} ${lang.padEnd(12)} Two Sum       ${allPassed ? 'PASS' : 'FAIL'} (${results.filter((r) => r.passed).length}/${results.length})`
      );
      if (!allPassed) {
        const fail = results.find((r) => !r.passed)!;
        console.log(`   Expected: ${fail.expectedOutput}`);
        console.log(`   Actual:   ${fail.actualOutput}`);
        console.log(`   Error:    ${fail.error || fail.stderr}`);
      }
    }

    // Test Fibonacci
    if (FIB_SOLUTIONS[lang]) {
      const allCases = [
        ...(fib.testCases || []),
        ...(fib.hiddenTestCases || []),
      ];
      const results = await runTestCases(
        lang,
        version,
        FIB_SOLUTIONS[lang],
        allCases,
        { executionMode: 'FUNCTION', metadata: fib.metadata }
      );
      const allPassed = results.every((r) => r.passed);
      summary.push({
        lang,
        problem: 'Fibonacci (visible + hidden)',
        passed: allPassed,
        detail: allPassed
          ? `${results.length}/${results.length} cases`
          : results.find((r) => !r.passed)?.error || 'failed',
      });
      console.log(
        `${allPassed ? '✅' : '❌'} ${lang.padEnd(12)} Fibonacci     ${allPassed ? 'PASS' : 'FAIL'} (${results.filter((r) => r.passed).length}/${results.length})`
      );
      if (!allPassed) {
        const fail = results.find((r) => !r.passed)!;
        console.log(`   Expected: ${fail.expectedOutput}`);
        console.log(`   Actual:   ${fail.actualOutput}`);
        console.log(`   Error:    ${fail.error || fail.stderr}`);
      }
    }
  }

  console.log('\n========== SUMMARY ==========');
  const total = summary.length;
  const passed = summary.filter((s) => s.passed).length;
  console.log(`Total: ${passed}/${total} test suites passed\n`);

  await mongoose.disconnect();
  process.exit(passed === total ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
