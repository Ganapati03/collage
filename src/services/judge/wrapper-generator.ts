export interface ProblemMetadata {
  functionName: string;
  parameters: { name: string; type: string }[];
  returnType: string;
  problemType?: string;
}

export function generateWrapper(language: string, sourceCode: string, metadata: ProblemMetadata): string {
  if (!metadata || !metadata.functionName) return sourceCode;

  const { functionName, parameters } = metadata;

  switch (language.toLowerCase()) {
    case 'javascript':
    case 'typescript':
    case 'node':
      return generateNodeWrapper(sourceCode, functionName, parameters, metadata);
    case 'python':
    case 'python3':
      return generatePythonWrapper(sourceCode, functionName, parameters);
    case 'java':
      return generateJavaWrapper(sourceCode, functionName, parameters, metadata.returnType);
    case 'cpp':
    case 'c++':
      return generateCppWrapper(sourceCode, functionName, parameters, metadata.returnType);
    default:
      // Fallback to raw source code if language wrapper is not implemented yet
      return sourceCode;
  }
}

function generateNodeWrapper(sourceCode: string, functionName: string, parameters: { name: string; type: string }[], metadata: ProblemMetadata): string {
  let paramParsers = '';
  let paramNames = [];

  let builders = '';
  let serializers = 'return result;';
  
  if (metadata.problemType === 'LINKED_LIST') {
      builders = `
class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}
function buildLinkedList(arr) {
    if (!arr || !arr.length) return null;
    let head = new ListNode(arr[0]);
    let current = head;
    for (let i = 1; i < arr.length; i++) {
        current.next = new ListNode(arr[i]);
        current = current.next;
    }
    return head;
}
function serializeLinkedList(head) {
    let arr = [];
    while (head) {
        arr.push(head.val);
        head = head.next;
    }
    return arr;
}
      `;
      
      for (let i = 0; i < parameters.length; i++) {
        if (parameters[i].type.toLowerCase() === 'listnode') {
            paramParsers += `const arg${i} = buildLinkedList(JSON.parse(lines[${i}]));\n`;
            paramNames.push(`arg${i}`);
        } else {
            paramParsers += `const arg${i} = JSON.parse(lines[${i}]);\n`;
            paramNames.push(`arg${i}`);
        }
      }
      
      if (metadata.returnType?.toLowerCase() === 'listnode') {
          serializers = 'return serializeLinkedList(result);';
      }
  } else {
      for (let i = 0; i < parameters.length; i++) {
        paramParsers += `const arg${i} = JSON.parse(lines[${i}]);\n`;
        paramNames.push(`arg${i}`);
      }
  }

  const wrapper = `
const fs = require('fs');

${builders}

${sourceCode}

function __main__() {
  try {
    const input = fs.readFileSync('/dev/stdin', 'utf-8').trim();
    if (!input) return;
    const lines = input.split('\\n');
    ${paramParsers}
    const result = ${functionName}(${paramNames.join(', ')});
    let finalOutput = result;
    ${metadata.problemType === 'LINKED_LIST' ? 'finalOutput = serializeLinkedList(result);' : ''}
    if (finalOutput !== undefined) {
      console.log(JSON.stringify(finalOutput));
    }
  } catch(e) {
    console.error(e);
  }
}

__main__();
`;
  return wrapper;
}

function generatePythonWrapper(sourceCode: string, functionName: string, parameters: { name: string; type: string }[]): string {
  let paramParsers = '';
  let paramNames = [];

  for (let i = 0; i < parameters.length; i++) {
    paramParsers += `    arg${i} = json.loads(lines[${i}])\n`;
    paramNames.push(`arg${i}`);
  }

  const wrapper = `
import sys
import json

${sourceCode}

def __main__():
    try:
        input_data = sys.stdin.read().strip()
        if not input_data:
            return
        lines = input_data.split('\\n')
${paramParsers}
        result = ${functionName}(${paramNames.join(', ')})
        if result is not None:
            # Print with no spaces to match JSON stringify style
            print(json.dumps(result, separators=(',', ':')))
    except Exception as e:
        print("Error:", e, file=sys.stderr)

if __name__ == '__main__':
    __main__()
`;
  return wrapper;
}

// Simple parsing for Java (supports int, String, int[], String[])
function generateJavaWrapper(sourceCode: string, functionName: string, parameters: { name: string; type: string }[], returnType: string): string {
  
  const parseLogic = (index: number, type: string, name: string) => {
    const t = type.toLowerCase().replace(/\s+/g, '');
    if (t === 'int' || t === 'number') {
      return `int ${name} = Integer.parseInt(lines.get(${index}));`;
    } else if (t === 'string') {
      return `String ${name} = lines.get(${index}).replace("\"", "");`;
    } else if (t === 'int[]' || t === 'number[]') {
      return `
        String raw${index} = lines.get(${index}).replaceAll("[\\\\[\\\\]\\\\s]", "");
        int[] ${name};
        if (raw${index}.isEmpty()) {
            ${name} = new int[0];
        } else {
            String[] parts${index} = raw${index}.split(",");
            ${name} = new int[parts${index}.length];
            for(int i=0; i<parts${index}.length; i++) {
                ${name}[i] = Integer.parseInt(parts${index}[i]);
            }
        }
      `;
    }
    return `String ${name} = lines.get(${index});`; // fallback
  };

  let paramParsers = '';
  let paramNames = [];

  for (let i = 0; i < parameters.length; i++) {
    paramParsers += parseLogic(i, parameters[i].type, `arg${i}`) + '\n';
    paramNames.push(`arg${i}`);
  }

  let printLogic = `System.out.println(result);`;
  const retT = returnType?.toLowerCase().replace(/\s+/g, '') || '';
  if (retT === 'int[]' || retT === 'number[]') {
    printLogic = `
      StringBuilder sb = new StringBuilder("[");
      for(int i=0; i<result.length; i++){
          sb.append(result[i]);
          if(i < result.length - 1) sb.append(",");
      }
      sb.append("]");
      System.out.println(sb.toString());
    `;
  }

  // Java requires the class to be named Main generally, or we just append public class Main.
  // The user's code usually is `class Solution { public int twoSum(...) { ... } }`
  const wrapper = `
import java.util.*;
import java.io.*;

${sourceCode}

public class Main {
    public static void main(String[] args) {
        try {
            BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
            List<String> lines = new ArrayList<>();
            String line;
            while ((line = br.readLine()) != null) {
                if (!line.trim().isEmpty()) {
                    lines.add(line.trim());
                }
            }
            if (lines.isEmpty()) return;

            ${paramParsers}

            Solution solution = new Solution();
            var result = solution.${functionName}(${paramNames.join(', ')});
            
            ${printLogic}
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
`;
  return wrapper;
}


// Simple parsing for C++ (supports int, string, vector<int>)
function generateCppWrapper(sourceCode: string, functionName: string, parameters: { name: string; type: string }[], returnType: string): string {
  const parseLogic = (index: number, type: string, name: string) => {
    const t = type.toLowerCase().replace(/\s+/g, '');
    if (t === 'int' || t === 'number') {
      return `int ${name} = std::stoi(lines[${index}]);`;
    } else if (t === 'string') {
      return `std::string ${name} = lines[${index}];\n        ${name}.erase(std::remove(${name}.begin(), ${name}.end(), '"'), ${name}.end());`;
    } else if (t === 'int[]' || t === 'number[]' || t === 'vector<int>') {
      return `
        std::string raw${index} = lines[${index}];
        std::vector<int> ${name};
        std::string temp${index} = "";
        for(char c : raw${index}) {
            if(c == '[' || c == ']' || c == ' ') continue;
            if(c == ',') {
                if(!temp${index}.empty()) {
                    ${name}.push_back(std::stoi(temp${index}));
                    temp${index} = "";
                }
            } else {
                temp${index} += c;
            }
        }
        if(!temp${index}.empty()) ${name}.push_back(std::stoi(temp${index}));
      `;
    }
    return `std::string ${name} = lines[${index}];`; // fallback
  };

  let paramParsers = '';
  let paramNames = [];

  for (let i = 0; i < parameters.length; i++) {
    paramParsers += parseLogic(i, parameters[i].type, `arg${i}`) + '\n';
    paramNames.push(`arg${i}`);
  }

  let printLogic = `std::cout << result << std::endl;`;
  const retT = returnType?.toLowerCase().replace(/\s+/g, '') || '';
  if (retT === 'int[]' || retT === 'number[]' || retT === 'vector<int>') {
    printLogic = `
      std::cout << "[";
      for(size_t i = 0; i < result.size(); i++) {
          std::cout << result[i];
          if(i < result.size() - 1) std::cout << ",";
      }
      std::cout << "]" << std::endl;
    `;
  }

  const wrapper = `
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>

${sourceCode}

int main() {
    std::vector<std::string> lines;
    std::string line;
    while (std::getline(std::cin, line)) {
        if (!line.empty()) {
            lines.push_back(line);
        }
    }
    if (lines.empty()) return 0;

    ${paramParsers}

    Solution solution;
    auto result = solution.${functionName}(${paramNames.join(', ')});
    
    ${printLogic}

    return 0;
}
`;
  return wrapper;
}
