/**
 * Two Sum only — all languages, visible + hidden test cases.
 * Run: npx tsx scripts/test-judge-twosum.ts
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { runTestCases } from '../src/services/judge/evaluate';

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const RUNTIMES: Record<string, string> = {
  python: '3.10.0',
  javascript: '18.15.0',
  java: '15.0.2',
  'c++': '10.2.0',
  go: '1.16.2',
  csharp: '6.12.0',
  php: '8.2.3',
};

const SOLUTIONS: Record<string, string> = {
  python: `def twoSum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen: return [seen[target - n], i]
        seen[n] = i
    return []`,
  javascript: `function twoSum(nums, target) {
    const s = {};
    for (let i = 0; i < nums.length; i++) {
      if (s[target - nums[i]] !== undefined) return [s[target - nums[i]], i];
      s[nums[i]] = i;
    }
    return [];
  }`,
  java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        java.util.Map<Integer,Integer> s = new java.util.HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int c = target - nums[i];
            if (s.containsKey(c)) return new int[]{s.get(c), i};
            s.put(nums[i], i);
        }
        return new int[]{};
    }
}`,
  'c++': `class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int,int> s;
        for (int i = 0; i < (int)nums.size(); i++) {
            int c = target - nums[i];
            if (s.count(c)) return {s[c], i};
            s[nums[i]] = i;
        }
        return {};
    }
};`,
  go: `func twoSum(nums []int, target int) []int {
    seen := make(map[int]int)
    for i, n := range nums {
        if j, ok := seen[target-n]; ok { return []int{j, i} }
        seen[n] = i
    }
    return []int{}
}`,
  csharp: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        var s = new System.Collections.Generic.Dictionary<int,int>();
        for (int i = 0; i < nums.Length; i++) {
            int c = target - nums[i];
            if (s.ContainsKey(c)) return new int[] { s[c], i };
            s[nums[i]] = i;
        }
        return new int[] {};
    }
}`,
  php: `class Solution {
    function twoSum($nums, $target) {
        $s = [];
        foreach ($nums as $i => $n) {
            if (isset($s[$target - $n])) return [$s[$target - $n], $i];
            $s[$n] = $i;
        }
        return [];
    }
}`,
};

async function main() {
  console.log('\n========== TWO SUM — ALL LANGUAGES ==========\n');

  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/placement_app');
  const problem = await mongoose.connection.db.collection('codingquestions').findOne({ title: 'Two Sum' });
  if (!problem) {
    console.error('Two Sum problem not found in DB');
    process.exit(1);
  }

  const cases = [...(problem.testCases || []), ...(problem.hiddenTestCases || [])];
  const ctx = { executionMode: 'FUNCTION' as const, metadata: problem.metadata };
  let passed = 0;

  for (const lang of Object.keys(RUNTIMES)) {
    const results = await runTestCases(lang, RUNTIMES[lang], SOLUTIONS[lang], cases, ctx);
    const ok = results.every((r) => r.passed);
    if (ok) passed++;
    const fail = results.find((r) => !r.passed);
    console.log(
      `${ok ? '✅' : '❌'} ${lang.padEnd(12)} ${ok ? 'PASS' : 'FAIL'} (${results.filter((r) => r.passed).length}/${results.length})${
        fail ? ` — ${fail.error || fail.stderr?.slice(0, 80)}` : ''
      }`
    );
  }

  console.log(`\nResult: ${passed}/${Object.keys(RUNTIMES).length} languages passed\n`);
  await mongoose.disconnect();
  process.exit(passed === Object.keys(RUNTIMES).length ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
