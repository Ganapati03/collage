"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Plus, Trash2, Save, Sparkles, Loader2 } from "lucide-react";

interface TestCase {
  input: string;
  output: string;
}

interface CodingQuestionFormProps {
  initialData?: any;
  isEdit?: boolean;
}

export function CodingQuestionForm({ initialData, isEdit = false }: CodingQuestionFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationIssues, setValidationIssues] = useState<{ field: string; message: string }[]>([]);

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    difficulty: initialData?.difficulty || "Medium",
    topics: initialData?.topics?.join(", ") || "",
    acceptance: initialData?.acceptance || "0%",
    description: initialData?.description || "",
    inputFormat: initialData?.inputFormat || "",
    outputFormat: initialData?.outputFormat || "",
    constraints: initialData?.constraints || "",
    sampleInput: initialData?.sampleInput || "",
    sampleOutput: initialData?.sampleOutput || "",
    executionMode: initialData?.executionMode || "STDIN",
  });

  const [metadata, setMetadata] = useState({
    functionName: initialData?.metadata?.functionName || "",
    returnType: initialData?.metadata?.returnType || "",
    parameters: initialData?.metadata?.parameters || []
  });

  const [hiddenTestCases, setHiddenTestCases] = useState<TestCase[]>(
    initialData?.hiddenTestCases?.length > 0 ? initialData.hiddenTestCases : []
  );

  const [testCases, setTestCases] = useState<TestCase[]>(
    initialData?.testCases?.length > 0 ? initialData.testCases : [{ input: "", output: "" }]
  );

  const handleAddTestCase = () => {
    setTestCases([...testCases, { input: "", output: "" }]);
  };

  const handleRemoveTestCase = (index: number) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const handleTestCaseChange = (index: number, field: "input" | "output", value: string) => {
    const updated = [...testCases];
    updated[index][field] = value;
    setTestCases(updated);
  };

  const handleGenerateWithAI = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/officer/coding-questions/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          difficulty: formData.difficulty,
          topics: formData.topics
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate question");
      }

      setFormData({
        title: data.title || "",
        difficulty: data.difficulty || formData.difficulty,
        topics: Array.isArray(data.topics) ? data.topics.join(", ") : (data.topics || formData.topics),
        acceptance: formData.acceptance, // Keep user's acceptance or default
        description: data.description || "",
        inputFormat: data.inputFormat || "",
        outputFormat: data.outputFormat || "",
        constraints: data.constraints || "",
        sampleInput: data.sampleInput || "",
        sampleOutput: data.sampleOutput || "",
        executionMode: data.executionMode || formData.executionMode || "STDIN",
      });

      if (data.metadata) {
        setMetadata({
          functionName: data.metadata.functionName || "",
          returnType: data.metadata.returnType || "",
          parameters: data.metadata.parameters || []
        });
      }

      if (data.testCases && Array.isArray(data.testCases) && data.testCases.length > 0) {
        setTestCases(data.testCases);
      }

      if (data.hiddenTestCases && Array.isArray(data.hiddenTestCases)) {
        setHiddenTestCases(data.hiddenTestCases);
      }

      if (data._validation && !data._validation.valid) {
        setValidationIssues(data._validation.issues || []);
        alert(
          'AI generated a draft but some validation issues were found. Please review test case format before saving.\n\n' +
            (data._validation.issues || []).map((i: any) => `- ${i.message}`).join('\n')
        );
      } else {
        setValidationIssues([]);
      }
      
    } catch (error: any) {
      console.error("AI Generation error:", error);
      alert(error.message || "An error occurred while generating the question.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleValidate = async () => {
    setIsValidating(true);
    setValidationIssues([]);
    try {
      const payload = {
        ...formData,
        topics: Array.isArray(formData.topics) 
          ? formData.topics 
          : (formData.topics || "").split(",").map((t: string) => t.trim()).filter(Boolean),
        testCases: testCases.filter(tc => tc.input.trim() !== "" && tc.output.trim() !== ""),
        hiddenTestCases: hiddenTestCases.filter(tc => tc.input.trim() !== "" && tc.output.trim() !== ""),
        metadata: formData.executionMode === "FUNCTION" ? metadata : undefined
      };

      const res = await fetch("/api/officer/coding-questions/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.valid) {
        setValidationIssues([]);
        alert("Validation passed! Test case format and execution wrappers are compatible with the judge system.");
      } else {
        setValidationIssues(data.issues || []);
        alert(
          "Validation failed:\n\n" +
            (data.issues || []).map((i: any) => `- ${i.message}`).join("\n")
        );
      }
    } catch (error: any) {
      alert(error.message || "Validation request failed");
    } finally {
      setIsValidating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...formData,
      topics: Array.isArray(formData.topics) 
        ? formData.topics 
        : (formData.topics || "").split(",").map((t: string) => t.trim()).filter(Boolean),
      testCases: testCases.filter(tc => tc.input.trim() !== "" && tc.output.trim() !== ""),
      hiddenTestCases: hiddenTestCases.filter(tc => tc.input.trim() !== "" && tc.output.trim() !== ""),
      metadata: formData.executionMode === "FUNCTION" ? metadata : undefined
    };

    try {
      const url = isEdit ? `/api/coding-questions/${initialData.id}` : "/api/coding-questions";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push("/dashboard/officer/coding");
        router.refresh();
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.error}`);
      }
    } catch (error) {
      console.error("Error saving question:", error);
      alert("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/dashboard/officer/coding")}
            className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">{isEdit ? "Edit Question" : "Create New Question"}</h1>
            <p className="text-zinc-500 mt-1">Fill in the details for the coding problem.</p>
          </div>
        </div>
        {!isEdit && (
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={handleValidate}
              disabled={isValidating}
              variant="outline"
              className="border-indigo-200 text-indigo-700 hover:bg-indigo-50"
            >
              {isValidating ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {isValidating ? "Validating..." : "Validate Problem"}
            </Button>
            <Button 
              onClick={handleGenerateWithAI} 
              disabled={isGenerating}
              className="bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-500/20"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              {isGenerating ? "Generating..." : "Generate with AI"}
            </Button>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6 bg-white border-zinc-200 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="title">Problem Title *</Label>
              <Input
                id="title"
                required
                placeholder="e.g., Two Sum"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="difficulty">Difficulty *</Label>
              <Select 
                value={formData.difficulty} 
                onValueChange={(val) => setFormData({ ...formData, difficulty: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Easy">Easy</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="topics">Topics (comma-separated)</Label>
              <Input
                id="topics"
                placeholder="e.g., Array, Hash Table"
                value={formData.topics}
                onChange={(e) => setFormData({ ...formData, topics: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="acceptance">Acceptance Rate</Label>
              <Input
                id="acceptance"
                placeholder="e.g., 49.2%"
                value={formData.acceptance}
                onChange={(e) => setFormData({ ...formData, acceptance: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Problem Description *</Label>
            <Textarea
              id="description"
              required
              rows={5}
              placeholder="Detailed description of the problem..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="inputFormat">Input Format</Label>
              <Textarea
                id="inputFormat"
                rows={3}
                placeholder="How the input is provided..."
                value={formData.inputFormat}
                onChange={(e) => setFormData({ ...formData, inputFormat: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="outputFormat">Output Format</Label>
              <Textarea
                id="outputFormat"
                rows={3}
                placeholder="What should be returned/printed..."
                value={formData.outputFormat}
                onChange={(e) => setFormData({ ...formData, outputFormat: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="constraints">Constraints</Label>
            <Textarea
              id="constraints"
              rows={3}
              placeholder="e.g., 2 <= nums.length <= 10^4"
              value={formData.constraints}
              onChange={(e) => setFormData({ ...formData, constraints: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="sampleInput">Sample Input (for UI Display)</Label>
              <Textarea
                id="sampleInput"
                rows={3}
                placeholder="nums = [2,7,11,15]\ntarget = 9"
                value={formData.sampleInput}
                onChange={(e) => setFormData({ ...formData, sampleInput: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sampleOutput">Sample Output (for UI Display)</Label>
              <Textarea
                id="sampleOutput"
                rows={3}
                placeholder="[0,1]"
                value={formData.sampleOutput}
                onChange={(e) => setFormData({ ...formData, sampleOutput: e.target.value })}
              />
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-white border-zinc-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h3 className="text-xl font-bold text-zinc-900">Execution Configuration</h3>
              <p className="text-zinc-500 text-sm mt-1">Configure how the code will be executed</p>
            </div>
            <div className="w-48">
              <Select 
                value={formData.executionMode} 
                onValueChange={(val) => setFormData({ ...formData, executionMode: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Execution Mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="STDIN">Standard I/O (Main)</SelectItem>
                  <SelectItem value="FUNCTION">Function Signature (LeetCode Style)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {formData.executionMode === "FUNCTION" && (
            <div className="space-y-6 pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Function Name</Label>
                  <Input
                    placeholder="e.g. twoSum"
                    value={metadata.functionName}
                    onChange={(e) => setMetadata({ ...metadata, functionName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Return Type</Label>
                  <Input
                    placeholder="e.g. int[] or number[]"
                    value={metadata.returnType}
                    onChange={(e) => setMetadata({ ...metadata, returnType: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-4 border rounded-lg p-4 bg-zinc-50/50">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Parameters</Label>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => setMetadata({ ...metadata, parameters: [...metadata.parameters, { name: "", type: "" }] })}
                  >
                    <Plus className="w-4 h-4 mr-2" /> Add Parameter
                  </Button>
                </div>
                
                {metadata.parameters.map((param: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-4">
                    <Input 
                      placeholder="Parameter Name (e.g. nums)" 
                      value={param.name}
                      onChange={(e) => {
                        const newParams = [...metadata.parameters];
                        newParams[idx].name = e.target.value;
                        setMetadata({ ...metadata, parameters: newParams });
                      }}
                    />
                    <Input 
                      placeholder="Parameter Type (e.g. int[])" 
                      value={param.type}
                      onChange={(e) => {
                        const newParams = [...metadata.parameters];
                        newParams[idx].type = e.target.value;
                        setMetadata({ ...metadata, parameters: newParams });
                      }}
                    />
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon" 
                      className="text-rose-500 shrink-0"
                      onClick={() => {
                        const newParams = [...metadata.parameters];
                        newParams.splice(idx, 1);
                        setMetadata({ ...metadata, parameters: newParams });
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {metadata.parameters.length === 0 && (
                  <p className="text-zinc-500 text-sm italic">No parameters defined.</p>
                )}
              </div>
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-zinc-900">Execution Test Cases</h3>
            <Button type="button" variant="outline" onClick={handleAddTestCase}>
              <Plus className="w-4 h-4 mr-2" />
              Add Test Case
            </Button>
          </div>

          {formData.executionMode === "FUNCTION" && (
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-4 text-sm text-indigo-900">
              <p className="font-semibold mb-1">FUNCTION mode test case format</p>
              <p>Put <strong>one JSON value per line</strong> in Input — one line per function parameter.</p>
              <p className="mt-1 font-mono text-xs">Example (twoSum): Input = [2,7,11,15] then 9 on next line · Output = [0,1]</p>
              <p className="mt-1 text-indigo-700">Do not use Java/C++ code syntax in test cases. Use JSON only.</p>
            </div>
          )}

          {validationIssues.length > 0 && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 space-y-1">
              <p className="font-semibold">Validation issues</p>
              {validationIssues.map((issue, i) => (
                <p key={i}>• {issue.message}</p>
              ))}
            </div>
          )}
          
          <div className="space-y-4">
            {testCases.map((tc, index) => (
              <Card key={index} className="p-4 bg-zinc-50 border-zinc-200">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-semibold text-zinc-700">Test Case #{index + 1}</span>
                  {testCases.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="text-rose-500 hover:bg-rose-100 hover:text-rose-600"
                      onClick={() => handleRemoveTestCase(index)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Standard Input</Label>
                    <Textarea 
                      rows={3}
                      className="font-mono text-sm"
                      placeholder="Input passed to stdin..."
                      value={tc.input}
                      onChange={(e) => handleTestCaseChange(index, "input", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Expected Output</Label>
                    <Textarea 
                      rows={3}
                      className="font-mono text-sm"
                      placeholder="Exact output matched via stdout..."
                      value={tc.output}
                      onChange={(e) => handleTestCaseChange(index, "output", e.target.value)}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-4 mt-8">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-zinc-900">Hidden Test Cases (Used for Submission)</h3>
            <Button type="button" variant="outline" onClick={() => setHiddenTestCases([...hiddenTestCases, { input: "", output: "" }])}>
              <Plus className="w-4 h-4 mr-2" />
              Add Hidden Case
            </Button>
          </div>
          
          <div className="space-y-4">
            {hiddenTestCases.map((tc, index) => (
              <Card key={index} className="p-4 bg-rose-50/30 border-rose-100">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-semibold text-rose-700">Hidden Test Case #{index + 1}</span>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm" 
                    className="text-rose-500 hover:bg-rose-100 hover:text-rose-600"
                    onClick={() => {
                      const updated = [...hiddenTestCases];
                      updated.splice(index, 1);
                      setHiddenTestCases(updated);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-rose-900">Input</Label>
                    <Textarea 
                      rows={2}
                      className="font-mono text-sm border-rose-200 focus-visible:ring-rose-500"
                      value={tc.input}
                      onChange={(e) => {
                        const updated = [...hiddenTestCases];
                        updated[index].input = e.target.value;
                        setHiddenTestCases(updated);
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-rose-900">Output</Label>
                    <Textarea 
                      rows={2}
                      className="font-mono text-sm border-rose-200 focus-visible:ring-rose-500"
                      value={tc.output}
                      onChange={(e) => {
                        const updated = [...hiddenTestCases];
                        updated[index].output = e.target.value;
                        setHiddenTestCases(updated);
                      }}
                    />
                  </div>
                </div>
              </Card>
            ))}
            {hiddenTestCases.length === 0 && (
              <p className="text-zinc-500 text-sm italic">No hidden test cases added. Submissions will only use sample cases.</p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-4 mt-8">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => router.push("/dashboard/officer/coding")}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
            disabled={loading}
          >
            <Save className="w-4 h-4 mr-2" />
            {loading ? "Saving..." : "Save Question"}
          </Button>
        </div>
      </form>
    </div>
  );
}
