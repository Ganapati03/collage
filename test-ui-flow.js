require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

// Mock frontend's normalizeCP function exactly as it exists in CodeEditor.tsx
const normalizeCP = (str) => {
    if (typeof str !== 'string') return '';
    return str
        .replace(/[\\[\\]"']/g, '') // Remove brackets and quotes
        .replace(/,/g, ' ')         // Replace commas with spaces
        .split('\\n')               // Split by newlines
        .map(line => line.trim())   // Trim each line
        .filter(line => line !== '') // Remove empty lines
        .join('\\n')                // Rejoin with newlines
        .replace(/\\s+/g, ' ')      // Collapse multiple spaces into one
        .trim();
};

const solutions = [
  {
    language: 'python',
    version: '3.10.0',
    code: \`import sys

# Fast I/O: Read all standard input at once
input_data = sys.stdin.read().split()
if not input_data:
    sys.exit()

k = int(input_data[0])
arr = input_data[1:]
n = len(arr)

if n > 0:
    k = k % n
    ans = arr[-k:] + arr[:-k]
    print(" ".join(ans))
\`
  },
  {
    language: 'node',
    version: '18.15.0',
    code: \`const fs = require('fs');

// Fast I/O: Read all standard input at once
const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
if (input.length === 0 || input[0] === '') {
    process.exit(0);
}

let k = parseInt(input[0], 10);
let arr = input.slice(1);
let n = arr.length;

if (n > 0) {
    k = k % n;
    let ans = arr.slice(-k).concat(arr.slice(0, -k));
    console.log(ans.join(' '));
}
\`
  },
  {
    language: 'java',
    version: '15.0.2',
    code: \`import java.io.*;
import java.util.*;

class Main {
    public static void main(String[] args) throws Exception {
        // Fast I/O: Read all bytes to prevent Scanner blocking in Sandbox
        byte[] bytes = System.in.readAllBytes();
        String input = new String(bytes).trim();
        if (input.isEmpty()) return;
        
        String[] tokens = input.split("\\\\s+");
        if (tokens.length == 0) return;
        
        int k = Integer.parseInt(tokens[0]);
        int n = tokens.length - 1;
        if (n == 0) return;
        
        k = k % n;
        
        StringBuilder sb = new StringBuilder();
        for (int i = n - k; i < n; i++) sb.append(tokens[i + 1]).append(" ");
        for (int i = 0; i < n - k; i++) sb.append(tokens[i + 1]).append(" ");
        
        System.out.println(sb.toString().trim());
    }
}\`
  },
  {
    language: 'c++',
    version: '10.2.0',
    code: \`#include <iostream>
#include <vector>
#include <string>

using namespace std;

int main() {
    // Fast I/O
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    vector<string> tokens;
    string s;
    while(cin >> s) {
        tokens.push_back(s);
    }
    if (tokens.empty()) return 0;
    
    int k = stoi(tokens[0]);
    int n = tokens.size() - 1;
    if (n == 0) return 0;
    
    k = k % n;
    
    for (int i = n - k; i < n; i++) cout << tokens[i + 1] << " ";
    for (int i = 0; i < n - k; i++) cout << tokens[i + 1] << " ";
    
    return 0;
}\`
  }
];

async function runUI_Simulation() {
    // 1. Connect to DB to get test case
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB.");
    
    const Problem = mongoose.models.Problem || mongoose.model('Problem', new mongoose.Schema({}, { strict: false }));
    const problem = await Problem.findOne({ title: "Rotate Array" });
    
    if (!problem) {
        console.error("Rotate Array problem not found.");
        process.exit(1);
    }
    
    const testCases = problem.testCases || [{ input: problem.sampleInput, output: problem.sampleOutput }];
    const testCase = testCases[0];
    
    console.log("\\n--- Testing TestCase 1 ---");
    console.log("Raw Input:\\n" + testCase.input);
    console.log("Raw Expected:\\n" + testCase.output);
    
    const normalizedInput = normalizeCP(testCase.input);
    const expectedNormalized = normalizeCP(testCase.output);
    
    console.log("Normalized Input:\\n" + normalizedInput);
    console.log("Normalized Expected:\\n" + expectedNormalized);
    console.log("--------------------------\\n");
    
    for (const sol of solutions) {
        console.log(\`Running \${sol.language}...\`);
        try {
            const res = await fetch('http://localhost:3000/api/execute/run', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    language: sol.language,
                    version: sol.version,
                    source_code: sol.code,
                    stdin: normalizedInput
                })
            });
            
            const data = await res.json();
            const { stdout, stderr, compile_output, status } = data;
            
            const actualOutput = stdout ? stdout.trim() : '';
            const actualNormalized = normalizeCP(actualOutput);
            
            const isCorrect = actualNormalized === expectedNormalized;
            const passed = (status === 'success' || (status === 'timeout' && isCorrect && actualNormalized !== '')) && isCorrect;
            
            if (passed) {
                console.log(\`✅ \${sol.language} PASSED!\`);
            } else {
                console.log(\`❌ \${sol.language} FAILED!\`);
                console.log("Status:", status);
                console.log("Actual Normalized:", \`"\${actualNormalized}"\`);
                console.log("Expected Normalized:", \`"\${expectedNormalized}"\`);
                console.log("Raw Stdout:", \`"\${actualOutput}"\`);
                console.log("Raw Stderr:", \`"\${stderr}"\`);
                console.log("Compile Output:", \`"\${compile_output}"\`);
            }
        } catch (e) {
            console.error(\`Network Error for \${sol.language}: \${e.message}\`);
        }
        console.log("--------------------------");
    }
    
    mongoose.disconnect();
}

runUI_Simulation();
