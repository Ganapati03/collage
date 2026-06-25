require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');
const fs = require('fs');

// Exact copy of normalizeCP from CodeEditor.tsx
const normalizeCP = (str) => {
    if (!str) return '';
    return str
        .replace(/[\\[\\]"']/g, '') // Remove brackets and quotes
        .replace(/,/g, ' ')       // Replace commas with spaces
        .split('\\n')              // Split by newlines
        .map(line => line.trim()) // Trim each line
        .filter(line => line !== '') // Remove empty lines
        .join('\\n')               // Rejoin with newlines
        .replace(/\\s+/g, ' ')     // Collapse multiple spaces into one
        .trim();
};

async function testAll() {
  await mongoose.connect(process.env.MONGODB_URI);
  const Problem = mongoose.models.Problem || mongoose.model('Problem', new mongoose.Schema({}, { strict: false }));
  const problem = await Problem.findOne({ title: "Rotate Array" });
  
  const testCases = problem.testCases || [{ input: problem.sampleInput, output: problem.sampleOutput }];
  const testCase = testCases[0];
  
  const normalizedInput = normalizeCP(testCase.input);
  const expectedNormalized = normalizeCP(testCase.output);
  
  console.log("Raw Input:\\n" + testCase.input);
  console.log("Raw Expected:\\n" + testCase.output);
  console.log("Normalized Input: [" + normalizedInput + "]");
  console.log("Normalized Expected: [" + expectedNormalized + "]\\n");
  
  const solutions = JSON.parse(fs.readFileSync('solutions.json', 'utf8'));
  const results = [];
  
  for (const sol of solutions) {
    console.log(\`Running \${sol.language}...\`);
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
    const actualOutput = data.stdout ? data.stdout.trim() : '';
    const actualNormalized = normalizeCP(actualOutput);
    
    const isCorrect = actualNormalized === expectedNormalized;
    const passed = (data.status === 'success' || (data.status === 'timeout' && isCorrect && actualNormalized !== '')) && isCorrect;
    
    results.push({
      language: sol.language,
      status: data.status,
      passed: passed,
      actualOutput: actualOutput,
      actualNormalized: actualNormalized,
      error: data.stderr || data.compile_output
    });
    console.log(\`\${sol.language}: \${passed ? 'PASSED' : 'FAILED'}\\n\`);
  }
  
  fs.writeFileSync('experiment_results.json', JSON.stringify(results, null, 2));
  console.log("Wrote experiment_results.json");
  mongoose.disconnect();
}

testAll();
