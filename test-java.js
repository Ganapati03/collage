const code = `import java.util.Scanner;
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        
        int k = sc.nextInt();
        ArrayList<String> arr = new ArrayList<>();
        
        while(sc.hasNext()) {
            arr.add(sc.next());
        }
        
        int n = arr.size();
        if (n == 0) return;
        
        k = k % n;
        // Print space-separated output
        for (int i = n - k; i < n; i++) System.out.print(arr.get(i) + " ");
        for (int i = 0; i < n - k; i++) System.out.print(arr.get(i) + " ");
    }
}`;

async function testJava() {
  try {
    const res = await fetch('http://127.0.0.1:2000/api/v2/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: 'java',
        version: '*',
        files: [{ content: code }],
        stdin: "2\n1 2 3 4 5"
      })
    });
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(e);
  }
}

testJava();
