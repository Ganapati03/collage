const solutions = [
  {
    language: "python",
    version: "*",
    code: `import sys
input_data = sys.stdin.read().split()
if len(input_data) >= 1:
    k = int(input_data[0])
    arr = input_data[1:]
    n = len(arr)
    k = k % n
    ans = arr[-k:] + arr[:-k]
    print(" ".join(ans))`
  },
  {
    language: "node",
    version: "*",
    code: `const fs = require('fs');
const input = fs.readFileSync('/dev/stdin', 'utf-8').trim().split(/\\s+/);
if (input.length > 1) {
    let k = parseInt(input[0], 10);
    let arr = input.slice(1);
    let n = arr.length;
    k = k % n;
    let ans = arr.slice(-k).concat(arr.slice(0, -k));
    console.log(ans.join(' '));
}`
  },
  {
    language: "java",
    version: "*",
    code: `import java.util.Scanner;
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
        for (int i = n - k; i < n; i++) System.out.print(arr.get(i) + " ");
        for (int i = 0; i < n - k; i++) System.out.print(arr.get(i) + " ");
    }
}`
  },
  {
    language: "c++",
    version: "*",
    code: `#include <iostream>
#include <vector>
#include <string>
using namespace std;
int main() {
    int k;
    if (!(cin >> k)) return 0;
    vector<string> arr;
    string s;
    while(cin >> s) {
        arr.push_back(s);
    }
    int n = arr.size();
    if (n == 0) return 0;
    k = k % n;
    for (int i = n - k; i < n; i++) cout << arr[i] << " ";
    for (int i = 0; i < n - k; i++) cout << arr[i] << " ";
    return 0;
}`
  },
  {
    language: "c",
    version: "*",
    code: `#include <stdio.h>
#include <stdlib.h>
int main() {
    int k;
    if (scanf("%d", &k) != 1) return 0;
    int arr[1000];
    int n = 0;
    while(scanf("%d", &arr[n]) == 1) {
        n++;
    }
    if (n == 0) return 0;
    k = k % n;
    for (int i = n - k; i < n; i++) printf("%d ", arr[i]);
    for (int i = 0; i < n - k; i++) printf("%d ", arr[i]);
    return 0;
}`
  },
  {
    language: "mono",
    version: "*",
    code: `using System;
using System.Collections.Generic;
class Program {
    static void Main() {
        string allInput = Console.In.ReadToEnd();
        string[] tokens = allInput.Split(new char[] { ' ', '\\n', '\\r', '\\t' }, StringSplitOptions.RemoveEmptyEntries);
        if (tokens.Length == 0) return;
        int k = int.Parse(tokens[0]);
        int n = tokens.Length - 1;
        if (n == 0) return;
        k = k % n;
        for (int i = n - k; i < n; i++) Console.Write(tokens[i + 1] + " ");
        for (int i = 0; i < n - k; i++) Console.Write(tokens[i + 1] + " ");
    }
}`
  },
  {
    language: "go",
    version: "*",
    code: `package main
import (
    "fmt"
    "io/ioutil"
    "os"
    "strings"
    "strconv"
)
func main() {
    bytes, _ := ioutil.ReadAll(os.Stdin)
    tokens := strings.Fields(string(bytes))
    if len(tokens) == 0 { return }
    k, _ := strconv.Atoi(tokens[0])
    arr := tokens[1:]
    n := len(arr)
    if n == 0 { return }
    k = k % n
    for i := n - k; i < n; i++ { fmt.Print(arr[i], " ") }
    for i := 0; i < n - k; i++ { fmt.Print(arr[i], " ") }
}`
  },
  {
    language: "ruby",
    version: "*",
    code: `input = $stdin.read.split
if input.length > 0
    k = input[0].to_i
    arr = input[1..-1]
    n = arr.length
    k = k % n
    ans = arr[-k..-1] + arr[0...-k]
    puts ans.join(" ")
end`
  },
  {
    language: "swift",
    version: "*",
    code: `import Foundation
let input = FileHandle.standardInput.readDataToEndOfFile()
if let str = String(data: input, encoding: .utf8) {
    let tokens = str.components(separatedBy: .whitespacesAndNewlines).filter { !$0.isEmpty }
    if tokens.count > 0 {
        var k = Int(tokens[0])!
        let arr = Array(tokens[1...])
        let n = arr.count
        if n > 0 {
            k = k % n
            let ans = arr[(n-k)...] + arr[0..<(n-k)]
            print(ans.joined(separator: " "))
        }
    }
}`
  },
  {
    language: "php",
    version: "*",
    code: `<?php
$input = file_get_contents("php://stdin");
$tokens = preg_split('/\\s+/', trim($input));
if (count($tokens) > 0 && $tokens[0] !== "") {
    $k = (int)$tokens[0];
    $arr = array_slice($tokens, 1);
    $n = count($arr);
    if ($n > 0) {
        $k = $k % $n;
        $ans = array_merge(array_slice($arr, -$k), array_slice($arr, 0, $n - $k));
        echo implode(" ", $ans);
    }
}`
  }
];

const testInput = "2\n1 2 3 4 5";
const expectedOutput = "4 5 1 2 3";

async function testAll() {
  for (const sol of solutions) {
    try {
      const res = await fetch('http://127.0.0.1:2000/api/v2/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: sol.language,
          version: sol.version,
          files: [{ name: 'main', content: sol.code }],
          stdin: testInput,
          run_timeout: 3000
        })
      });
      const data = await res.json();
      const output = (data.run?.stdout || "").trim();
      if (output === expectedOutput) {
        console.log("PASSED " + sol.language);
      } else {
        console.log("FAILED " + sol.language);
        console.log("   Expected:", expectedOutput);
        console.log("   Actual:", output);
        if (data.run?.stderr) console.log("   Error:", data.run.stderr);
        if (data.compile?.stderr) console.log("   Compile Error:", data.compile.stderr);
      }
    } catch (e) {
      console.log("NETWORK ERROR " + sol.language + ":", e.message);
    }
  }
}

testAll();
