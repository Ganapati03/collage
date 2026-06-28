import type { ProblemMetadata } from './adapters/BaseAdapter';

export type NormalizedParamType =
  | 'int'
  | 'float'
  | 'string'
  | 'bool'
  | 'int[]'
  | 'float[]'
  | 'string[]'
  | 'listnode'
  | 'unknown';

export function normalizeParamType(type: string): NormalizedParamType {
  const t = (type || '').toLowerCase().replace(/\s+/g, '');
  if (t === 'int' || t === 'number' || t === 'integer') return 'int';
  if (t === 'float' || t === 'double') return 'float';
  if (t === 'string' || t === 'str') return 'string';
  if (t === 'bool' || t === 'boolean') return 'bool';
  if (t === 'int[]' || t === 'number[]' || t === 'integer[]' || t === 'vector<int>') return 'int[]';
  if (t === 'float[]' || t === 'double[]' || t === 'number[]') return 'float[]';
  if (t === 'string[]' || t === 'vector<string>') return 'string[]';
  if (t === 'listnode') return 'listnode';
  return 'unknown';
}

export function normalizeReturnType(type: string): NormalizedParamType {
  return normalizeParamType(type);
}

/** Generate Python parser lines for one parameter. */
export function pythonParserLine(index: number, type: string, name: string): string {
  const t = normalizeParamType(type);
  if (t === 'int') {
    return `        try:\n            ${name} = json.loads(lines[${index}])\n        except (json.JSONDecodeError, ValueError):\n            ${name} = int(lines[${index}])\n`;
  }
  if (t === 'float') {
    return `        try:\n            ${name} = json.loads(lines[${index}])\n        except (json.JSONDecodeError, ValueError):\n            ${name} = float(lines[${index}])\n`;
  }
  if (t === 'string') {
    return `        try:\n            ${name} = json.loads(lines[${index}])\n        except json.JSONDecodeError:\n            ${name} = lines[${index}].strip('"')\n`;
  }
  if (t === 'bool') {
    return `        ${name} = json.loads(lines[${index}].lower())\n`;
  }
  if (t === 'listnode') {
    return `        ${name} = buildLinkedList(json.loads(lines[${index}]))\n`;
  }
  return `        ${name} = json.loads(lines[${index}])\n`;
}

/** Generate JavaScript parser lines for one parameter. */
export function javascriptParserLine(index: number, type: string, name: string): string {
  const t = normalizeParamType(type);
  if (t === 'int' || t === 'float' || t === 'bool' || t === 'int[]' || t === 'string[]' || t === 'float[]') {
    return `    const ${name} = JSON.parse(lines[${index}]);\n`;
  }
  if (t === 'string') {
    return `    const ${name} = JSON.parse(lines[${index}]);\n`;
  }
  if (t === 'listnode') {
    return `    const ${name} = buildLinkedList(JSON.parse(lines[${index}]));\n`;
  }
  return `    const ${name} = JSON.parse(lines[${index}]);\n`;
}

/** Generate Java parser lines for one parameter. */
export function javaParserLine(index: number, type: string, name: string): string {
  const t = normalizeParamType(type);
  if (t === 'int') {
    return `            int ${name} = Integer.parseInt(lines.get(${index}).trim());\n`;
  }
  if (t === 'float') {
    return `            double ${name} = Double.parseDouble(lines.get(${index}).trim());\n`;
  }
  if (t === 'string') {
    return `            String ${name} = lines.get(${index}).trim().replaceAll("^\\"|\\"$", "");\n`;
  }
  if (t === 'bool') {
    return `            boolean ${name} = Boolean.parseBoolean(lines.get(${index}).trim());\n`;
  }
  if (t === 'int[]') {
    return `            int[] ${name} = JudgeHelper.parseIntArray(lines.get(${index}));\n`;
  }
  return `            String ${name} = lines.get(${index});\n`;
}

export const JAVA_ARRAY_HELPER = `
class JudgeHelper {
    static int[] parseIntArray(String raw) {
        String cleaned = raw.trim();
        if (cleaned.startsWith("[")) cleaned = cleaned.substring(1);
        if (cleaned.endsWith("]")) cleaned = cleaned.substring(0, cleaned.length() - 1);
        cleaned = cleaned.trim();
        if (cleaned.isEmpty()) return new int[0];
        String[] parts = cleaned.split(",");
        int[] arr = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            arr[i] = Integer.parseInt(parts[i].trim());
        }
        return arr;
    }

    static String arrayToJson(int[] arr) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < arr.length; i++) {
            sb.append(arr[i]);
            if (i < arr.length - 1) sb.append(",");
        }
        sb.append("]");
        return sb.toString();
    }
}
`;

/** Generate C++ parser lines for one parameter. */
export function cppParserLine(index: number, type: string, name: string): string {
  const t = normalizeParamType(type);
  if (t === 'int') {
    return `    int ${name} = std::stoi(lines[${index}]);\n`;
  }
  if (t === 'float') {
    return `    double ${name} = std::stod(lines[${index}]);\n`;
  }
  if (t === 'string') {
    return `    std::string ${name} = lines[${index}];\n    if (!${name}.empty() && ${name}.front() == '"') { ${name}.erase(0, 1); if (!${name}.empty() && ${name}.back() == '"') ${name}.pop_back(); }\n`;
  }
  if (t === 'int[]' || t === 'vector<int>') {
    return `    std::vector<int> ${name} = parseIntVector(lines[${index}]);\n`;
  }
  return `    std::string ${name} = lines[${index}];\n`;
}

export const CPP_ARRAY_HELPER = `
std::vector<int> parseIntVector(const std::string& raw) {
    std::vector<int> result;
    std::string cleaned = raw;
    cleaned.erase(std::remove(cleaned.begin(), cleaned.end(), '['), cleaned.end());
    cleaned.erase(std::remove(cleaned.begin(), cleaned.end(), ']'), cleaned.end());
    std::stringstream ss(cleaned);
    std::string item;
    while (std::getline(ss, item, ',')) {
        item.erase(0, item.find_first_not_of(" \\t"));
        item.erase(item.find_last_not_of(" \\t") + 1);
        if (!item.empty()) result.push_back(std::stoi(item));
    }
    return result;
}
`;

export const GO_ARRAY_HELPER = `
func parseIntSlice(s string) []int {
    s = strings.TrimSpace(s)
    s = strings.TrimPrefix(s, "[")
    s = strings.TrimSuffix(s, "]")
    s = strings.TrimSpace(s)
    if s == "" {
        return []int{}
    }
    parts := strings.Split(s, ",")
    out := make([]int, 0, len(parts))
    for _, p := range parts {
        v, _ := strconv.Atoi(strings.TrimSpace(p))
        out = append(out, v)
    }
    return out
}
`;

/** Generate Go parser lines for one parameter. */
export function goParserLine(index: number, type: string, name: string): string {
  const t = normalizeParamType(type);
  if (t === 'int') {
    return `    ${name}, _ := strconv.Atoi(strings.TrimSpace(lines[${index}]))\n`;
  }
  if (t === 'float') {
    return `    ${name}, _ := strconv.ParseFloat(strings.TrimSpace(lines[${index}]), 64)\n`;
  }
  if (t === 'string') {
    return `    ${name} := strings.Trim(strings.TrimSpace(lines[${index}]), "\\"")\n`;
  }
  if (t === 'bool') {
    return `    ${name}, _ := strconv.ParseBool(strings.TrimSpace(lines[${index}]))\n`;
  }
  if (t === 'int[]') {
    return `    ${name} := parseIntSlice(lines[${index}])\n`;
  }
  return `    ${name} := lines[${index}]\n`;
}

/** Generate C# parser lines for one parameter. */
export function csharpParserLine(index: number, type: string, name: string): string {
  const t = normalizeParamType(type);
  if (t === 'int') {
    return `        int ${name} = int.Parse(lines[${index}].Trim());\n`;
  }
  if (t === 'float') {
    return `        double ${name} = double.Parse(lines[${index}].Trim());\n`;
  }
  if (t === 'string') {
    return `        string ${name} = lines[${index}].Trim().Trim('"');\n`;
  }
  if (t === 'bool') {
    return `        bool ${name} = bool.Parse(lines[${index}].Trim().ToLower());\n`;
  }
  if (t === 'int[]') {
    return `        int[] ${name} = JudgeHelper.ParseIntArray(lines[${index}]);\n`;
  }
  return `        string ${name} = lines[${index}];\n`;
}

/** Generate PHP parser lines for one parameter. */
export function phpParserLine(index: number, type: string, name: string): string {
  const t = normalizeParamType(type);
  if (t === 'int') {
    return `$${name} = (int)trim($lines[${index}]);\n`;
  }
  if (t === 'float') {
    return `$${name} = (float)trim($lines[${index}]);\n`;
  }
  if (t === 'string') {
    return `$${name} = trim($lines[${index}], '"');\n`;
  }
  if (t === 'bool') {
    return `$${name} = filter_var(trim($lines[${index}]), FILTER_VALIDATE_BOOLEAN);\n`;
  }
  if (t === 'int[]') {
    return `$${name} = json_decode($lines[${index}], true) ?? [];\n`;
  }
  return `$${name} = $lines[${index}];\n`;
}

/** Serialize return value in Java. */
export function javaSerializer(returnType: string): string {
  const t = normalizeReturnType(returnType);
  if (t === 'int[]') {
    return `            System.out.println(JudgeHelper.arrayToJson(result));`;
  }
  if (t === 'string') {
    return `            System.out.println("\\"" + result + "\\"");`;
  }
  if (t === 'bool') {
    return `            System.out.println(result ? "true" : "false");`;
  }
  return `            System.out.println(result);`;
}


export function cppSerializer(returnType: string): string {
  const t = normalizeReturnType(returnType);
  if (t === 'int[]') {
    return `    std::cout << vectorToJson(result) << std::endl;`;
  }
  return `    std::cout << result << std::endl;`;
}

export const CPP_SERIALIZE_HELPER = `
std::string vectorToJson(const std::vector<int>& v) {
    std::ostringstream oss;
    oss << "[";
    for (size_t i = 0; i < v.size(); i++) {
        oss << v[i];
        if (i + 1 < v.size()) oss << ",";
    }
    oss << "]";
    return oss.str();
}
`;

export function goSerializer(returnType: string): string {
  const t = normalizeReturnType(returnType);
  if (t === 'int[]') {
    return `    fmt.Print("[")
    for i, v := range result {
        fmt.Print(v)
        if i < len(result)-1 {
            fmt.Print(",")
        }
    }
    fmt.Println("]")`;
  }
  return `    fmt.Println(result)`;
}

export function goNeedsArrayHelper(metadata: { parameters?: { type: string }[]; returnType?: string }): boolean {
  const paramNeeds = (metadata.parameters || []).some(
    (p) => normalizeParamType(p.type) === 'int[]'
  );
  const returnNeeds = normalizeReturnType(metadata.returnType || '') === 'int[]';
  return paramNeeds || returnNeeds;
}

export function csharpSerializer(returnType: string): string {
  const t = normalizeReturnType(returnType);
  if (t === 'int[]') {
    return `        Console.WriteLine(JudgeHelper.ArrayToJson(result));`;
  }
  return `        Console.WriteLine(result);`;
}

export function phpSerializer(): string {
  return 'echo json_encode($result);';
}

export const CSHARP_HELPER = `
class JudgeHelper {
    public static int[] ParseIntArray(string raw) {
        string cleaned = raw.Trim();
        if (cleaned.StartsWith("[")) cleaned = cleaned.Substring(1);
        if (cleaned.EndsWith("]")) cleaned = cleaned.Substring(0, cleaned.Length - 1);
        cleaned = cleaned.Trim();
        if (string.IsNullOrEmpty(cleaned)) return new int[0];
        return cleaned.Split(',').Select(s => int.Parse(s.Trim())).ToArray();
    }
    public static string ArrayToJson(int[] arr) {
        return "[" + string.Join(",", arr) + "]";
    }
}
`;

export function countExpectedInputLines(metadata: ProblemMetadata): number {
  return metadata.parameters?.length ?? 0;
}

export function looksLikeCodeSnippet(value: string): boolean {
  const s = (value || '').trim();
  if (!s) return false;
  return (
    /;\s*$/.test(s) ||
    /\breturn\b/i.test(s) ||
    /\bclass\s+\w+/i.test(s) ||
    /\bint\[\]\s+\w+\s*=/.test(s) ||
    /\bpublic\s+(static\s+)?\w+/i.test(s) ||
    /\bdef\s+\w+/.test(s) ||
    /\bfunction\s+\w+/.test(s)
  );
}
