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

const code = "import sys\\n\\ninput_data = sys.stdin.read().split()\\nif not input_data:\\n    sys.exit()\\n\\nk = int(input_data[0])\\narr = input_data[1:]\\nn = len(arr)\\n\\nif n > 0:\\n    k = k % n\\n    ans = arr[-k:] + arr[:-k]\\n    print(' '.join(ans))";

async function testApi() {
  try {
    const res = await fetch('http://localhost:3000/api/execute/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: 'python',
        version: '3.10.0',
        source_code: code,
        stdin: normalizeCP("2\\n[1, 2, 3, 4, 5]")
      })
    });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
    
    console.log("Expected Normalized:", normalizeCP("[4, 5, 1, 2, 3]"));
    console.log("Actual Normalized:", normalizeCP(data.stdout));
  } catch (e) {
    console.error(e);
  }
}

testApi();
