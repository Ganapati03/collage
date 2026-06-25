const fs = require('fs');

const code = "import java.io.*;\nimport java.util.*;\n\nclass Main {\n    public static void main(String[] args) throws Exception {\n        byte[] bytes = System.in.readAllBytes();\n        String input = new String(bytes).trim();\n        if (input.isEmpty()) return;\n        \n        String[] tokens = input.split(\"\\\\\\\\s+\");\n        if (tokens.length == 0) return;\n        \n        int k = Integer.parseInt(tokens[0]);\n        int n = tokens.length - 1;\n        \n        if (n > 0) {\n            k = k % n;\n            StringBuilder sb = new StringBuilder();\n            for (int i = n - k; i < n; i++) sb.append(tokens[i + 1]).append(\" \");\n            for (int i = 0; i < n - k; i++) sb.append(tokens[i + 1]).append(\" \");\n            System.out.println(sb.toString().trim());\n        }\n    }\n}";

async function testApi() {
  try {
    const res = await fetch('http://localhost:3000/api/execute/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: 'java',
        version: '15.0.2',
        source_code: code,
        stdin: "2 1 2 3 4 5"
      })
    });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(e);
  }
}

testApi();
