const code = `import java.util.Scanner;
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) throws Exception {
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
}`;

async function testApi() {
  try {
    const res = await fetch('http://localhost:3000/api/execute/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: 'java',
        version: '15.0.2',
        source_code: code,
        stdin: "2\n1 2 3 4 5"
      })
    });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(e);
  }
}

testApi();
