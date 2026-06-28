import { ArrowLeft, Play, Send, Bookmark, CheckCircle, Code2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState, useEffect } from 'react';
import { Editor } from '@monaco-editor/react';

// Using Next.js API route for code execution

import { STARTER_TEMPLATES } from '@/lib/starter-templates';

interface CodeEditorProps {
  problem: any;
  onBack: () => void;
}

export function CodeEditor({ problem, onBack }: CodeEditorProps) {
  const [language, setLanguage] = useState('python');
  const [version, setVersion] = useState('*');
  const [runtimes, setRuntimes] = useState<any[]>([]);
  const getInitialCode = (lang: string) => {
      if (problem?.executionMode === 'FUNCTION' && problem?.metadata) {
          const { functionName, parameters } = problem.metadata;
          const paramStr = (parameters || []).map((p: any) => p.name).join(', ');
          
          if (lang === 'python' || lang === 'python3') {
              return `def ${functionName}(${paramStr}):\n    # Write your code here\n    pass`;
          } else if (lang === 'javascript' || lang === 'typescript' || lang === 'node') {
              return `function ${functionName}(${paramStr}) {\n    // Write your code here\n    \n}`;
          } else if (lang === 'java') {
              const typedParams = (parameters || []).map((p: any) => `${p.type} ${p.name}`).join(', ');
              return `class Solution {\n    public ${problem.metadata.returnType || 'void'} ${functionName}(${typedParams}) {\n        // Write your code here\n        \n    }\n}`;
          } else if (lang === 'cpp' || lang === 'c++') {
              const typedParams = (parameters || []).map((p: any) => `${p.type} ${p.name}`).join(', ');
              return `class Solution {\npublic:\n    ${problem.metadata.returnType || 'void'} ${functionName}(${typedParams}) {\n        // Write your code here\n        \n    }\n};`;
          } else if (lang === 'c') {
              const typedParams = (parameters || []).map((p: any) => `${p.type} ${p.name}`).join(', ');
              return `${problem.metadata.returnType || 'void'} ${functionName}(${typedParams}) {\n    // Write your code here\n    \n}`;
          } else if (lang === 'mono' || lang === 'csharp') {
              const typedParams = (parameters || []).map((p: any) => `${p.type} ${p.name}`).join(', ');
              return `class Solution {\n    public ${problem.metadata.returnType || 'void'} ${functionName}(${typedParams}) {\n        // Write your code here\n        \n    }\n}`;
          } else if (lang === 'go') {
              const typedParams = (parameters || []).map((p: any) => `${p.name} ${p.type}`).join(', ');
              return `func ${functionName}(${typedParams}) ${problem.metadata.returnType || ''} {\n    // Write your code here\n    \n}`;
          } else if (lang === 'php') {
              const typedParams = (parameters || []).map((p: any) => `$${p.name}`).join(', ');
              return `class Solution {\n    function ${functionName}(${typedParams}) {\n        // Write your code here\n        \n    }\n}`;
          }
      }
      return STARTER_TEMPLATES[lang as keyof typeof STARTER_TEMPLATES] || '// Write your code here';
  };

  const [code, setCode] = useState(getInitialCode('python'));
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState('testcases');

  useEffect(() => {
    const fetchRuntimes = async () => {
      try {
        const res = await fetch('/api/execute/runtimes');
        if (res.ok) {
          const data = await res.json();
          setRuntimes(data.runtimes || []);
          // Set initial to python if available
          const py = data.runtimes.find((r: any) => r.language === 'python');
          if (py) {
            setLanguage('python');
            setVersion(py.version);
          } else if (data.runtimes.length > 0) {
            setLanguage(data.runtimes[0].language);
            setVersion(data.runtimes[0].version);
            setCode(getInitialCode(data.runtimes[0].language));
          }
        }
      } catch (e) {
        console.error('Failed to fetch runtimes', e);
      }
    };
    fetchRuntimes();
  }, []);

  const handleLanguageChange = (newLanguageValue: string) => {
      const [newLang, newVersion] = newLanguageValue.split('::');
      setLanguage(newLang);
      setVersion(newVersion);
      setCode(getInitialCode(newLang));
  };

  const [testResults, setTestResults] = useState<any[]>([]);
  const [allPassed, setAllPassed] = useState(false);

  const handleRun = async () => {
    setIsRunning(true);
    setActiveTab('testcases');
    setAllPassed(false);

    const casesToRun = problem?.testCases?.length > 0
      ? problem.testCases
      : [{ input: problem?.sampleInput || '', output: problem?.sampleOutput || '' }];

    try {
      const promises = casesToRun.map(async (testCase: any) => {
        try {
          const res = await fetch('/api/execute/run', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              problemId: problem?._id || problem?.id,
              language,
              version,
              source_code: code,
              stdin: testCase.input,
              expectedOutput: testCase.output,
              executionMode: problem?.executionMode,
            }),
          });

          if (!res.ok) {
            throw new Error(`Execution service returned status ${res.status}`);
          }

          const data = await res.json();
          const passed = data.passed === true;

          return {
            input: testCase.input,
            expectedOutput: data.expectedOutput ?? testCase.output?.trim() ?? '',
            actualOutput: data.actualOutput ?? data.stdout?.trim() ?? '',
            stderr: [data.compile_output, data.stderr].filter(Boolean).join('\n'),
            status: data.status,
            passed,
          };
        } catch (error: any) {
          return {
            input: testCase.input,
            passed: false,
            status: 'execution_failed',
            stderr: error.message || 'Unknown error occurred',
          };
        }
      });

        const executedResults = await Promise.all(promises);
        setTestResults(executedResults);
        
        const allTestsPassed = executedResults.every(r => r.passed);
        setAllPassed(allTestsPassed);
        
        if (allTestsPassed) {
            setOutput("All test cases passed! You can now submit.");
        } else {
            setOutput("Some test cases failed. Please check the results.");
        }

    } catch (error: any) {
      console.error('Run failed:', error);
      setOutput('System error executing test cases.');
    } finally {
      setIsRunning(false);
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setOutput('Submitting your code against all test cases...\\nThis may take a moment.');
    setActiveTab('output');
    
    try {
      const response = await fetch('/api/execute/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: problem._id || problem.id,
          language,
          version,
          source_code: code
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        setOutput(`Submission Failed: ${data.error || 'Unknown error'}`);
      } else {
        const { status, passedTestCases, totalTestCases, results } = data;
        let finalOutput = `===== SUBMISSION RESULT =====\\n\\n`;
        finalOutput += `Status: ${status}\\n`;
        finalOutput += `Score: ${passedTestCases} / ${totalTestCases} Test Cases Passed\\n\\n`;
        
        if (status === 'Accepted') {
          finalOutput += `✅ Congratulations! Your code passed all test cases!`;
        } else {
          finalOutput += `❌ Your code failed.\\n\\n`;
          // Find first failed test case to show
          const failedTest = results.find((r: any) => !r.passed);
          if (failedTest) {
            finalOutput += `Failed at Test Case ${failedTest.testCaseIndex + 1}:\\n`;
            finalOutput += `Error: ${failedTest.error || 'Wrong Answer'}\\n`;
          }
        }
        
        setOutput(finalOutput);
      }
    } catch (error: any) {
      setOutput(`Error submitting code: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'medium':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'hard':
        return 'text-rose-600 bg-rose-50 border-rose-200';
      default:
        return 'text-zinc-600 bg-zinc-50 border-zinc-200';
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] min-h-[600px] bg-white border border-zinc-200 rounded-2xl shadow-sm flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 px-6 py-4 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-zinc-900">{problem?.title || 'Problem Title'}</h1>
              <div className="flex items-center gap-3 mt-1">
                <Badge variant="outline" className={getDifficultyColor(problem?.difficulty)}>
                  {problem?.difficulty}
                </Badge>
                <span className="text-zinc-500 text-sm font-medium">Acceptance: {problem?.acceptance}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-rose-500 hover:bg-rose-50">
              <Bookmark className="w-5 h-5" />
            </Button>
            <Select value={`${language}::${version}`} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-40 bg-zinc-50 border-zinc-200 text-zinc-900 focus:ring-rose-500 font-medium">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent className="bg-white border-zinc-200 max-h-[300px]">
                {runtimes.length === 0 ? (
                  <SelectItem value="loading::loading" disabled>Loading...</SelectItem>
                ) : (
                  runtimes.map((rt: any) => (
                    <SelectItem key={`${rt.language}::${rt.version}`} value={`${rt.language}::${rt.version}`}>
                      {rt.language.charAt(0).toUpperCase() + rt.language.slice(1)} ({rt.version})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>

            <div className="w-px h-6 bg-zinc-200 mx-1"></div>

            <Button
              onClick={handleRun}
              disabled={isRunning}
              variant="outline"
              className="border-zinc-200 text-zinc-900 hover:bg-zinc-50 font-medium"
            >
              {isRunning ? <div className="w-4 h-4 mr-2 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin"></div> : <Play className="w-4 h-4 mr-2" />}
              Run
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!allPassed || isRunning || isSubmitting}
              className={`${allPassed ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-sm shadow-rose-500/20' : 'bg-zinc-100 text-zinc-400 cursor-not-allowed border border-zinc-200'} font-medium transition-all`}
            >
              {isSubmitting ? <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <CheckCircle className="w-4 h-4 mr-2" />}
              Submit
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Problem Description */}
        <div className="w-full lg:w-5/12 xl:w-1/3 border-r border-zinc-200 overflow-y-auto bg-white">
          <div className="p-6">
            <Tabs defaultValue="description">
              <TabsList className="bg-zinc-100/80 p-1 rounded-xl w-full grid grid-cols-2 mb-6">
                <TabsTrigger value="description" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm text-zinc-500 font-medium">
                  Description
                </TabsTrigger>
                <TabsTrigger value="solutions" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm text-zinc-500 font-medium">
                  Solutions
                </TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="space-y-6 mt-0">
                <div>
                  <h2 className="text-zinc-900 font-bold mb-3">Problem Statement</h2>
                  <div className="text-zinc-600 whitespace-pre-wrap leading-relaxed">
                    {problem?.problemStatement || problem?.description || 'No description available.'}
                  </div>
                </div>

                {problem?.inputFormat && (
                  <div>
                    <h3 className="text-zinc-900 font-bold mb-2">Input Format</h3>
                    <p className="text-zinc-600 whitespace-pre-wrap">{problem.inputFormat}</p>
                  </div>
                )}

                {problem?.outputFormat && (
                  <div>
                    <h3 className="text-zinc-900 font-bold mb-2">Output Format</h3>
                    <p className="text-zinc-600 whitespace-pre-wrap">{problem.outputFormat}</p>
                  </div>
                )}

                {(problem?.sampleInput || problem?.sampleOutput) && (
                  <div>
                    <h3 className="text-zinc-900 font-bold mb-3">Example</h3>
                    <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4">
                      <pre className="text-zinc-800 text-sm whitespace-pre-wrap font-mono">
                        <code>
{`Input:
${problem.sampleInput || ''}

Output:
${problem.sampleOutput || ''}`}
                        </code>
                      </pre>
                    </div>
                  </div>
                )}

                {problem?.constraints && (
                  <div>
                    <h3 className="text-zinc-900 font-bold mb-3">Constraints</h3>
                    <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4">
                      <pre className="text-zinc-800 text-sm font-mono whitespace-pre-wrap">
                         {problem.constraints}
                      </pre>
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-zinc-900 font-bold mb-3">Topics</h3>
                  <div className="flex flex-wrap gap-2">
                    {problem?.topics?.map((topic: string) => (
                      <Badge key={topic} variant="secondary" className="bg-zinc-100 text-zinc-600 hover:bg-zinc-200">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>



              <TabsContent value="solutions" className="mt-0">
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 bg-zinc-50 rounded-2xl flex items-center justify-center mb-4 border border-zinc-100">
                    <Code2 className="w-8 h-8 text-zinc-300" />
                  </div>
                  <h3 className="text-zinc-900 font-bold mb-1">Community Solutions</h3>
                  <p className="text-zinc-500 text-sm max-w-[250px]">Unlock community solutions after attempting the problem.</p>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Code Editor & Output */}
        <div className="w-full lg:w-7/12 xl:w-2/3 flex flex-col bg-zinc-50">
          {/* Code Editor */}
          <div className="flex-1 flex flex-col min-h-[300px] border-b border-zinc-200">
            <div className="bg-zinc-900 border-b border-black/20 px-4 py-2.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-zinc-400" />
                <p className="text-zinc-400 text-sm font-medium">Editor</p>
              </div>
            </div>
            <div className="flex-1 bg-zinc-950 relative group">
              <Editor
                height="100%"
                language={language === 'c' || language === 'cpp' ? 'cpp' : language}
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  wordWrap: 'on',
                  padding: { top: 16 },
                  scrollBeyondLastLine: false,
                  smoothScrolling: true,
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on',
                  formatOnPaste: true,
                }}
                loading={
                  <div className="h-full w-full flex items-center justify-center bg-zinc-950">
                    <div className="w-6 h-6 border-2 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                }
              />
            </div>
          </div>

          {/* Test Cases & Output */}
          <div className="h-72 shrink-0 bg-white flex flex-col">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
              <div className="bg-zinc-50 border-b border-zinc-200 px-4 shrink-0">
                <TabsList className="bg-transparent border-0 h-auto p-0 gap-6">
                  <TabsTrigger
                    value="testcases"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-rose-600 data-[state=active]:border-b-2 data-[state=active]:border-rose-600 data-[state=active]:shadow-none rounded-none text-zinc-500 font-medium px-1 py-3"
                  >
                    Test Cases
                  </TabsTrigger>
                  <TabsTrigger
                    value="output"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-rose-600 data-[state=active]:border-b-2 data-[state=active]:border-rose-600 data-[state=active]:shadow-none rounded-none text-zinc-500 font-medium px-1 py-3"
                  >
                    Console Output
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="testcases" className="flex-1 overflow-y-auto p-4 m-0">
                <div className="space-y-4">
                {testResults.length > 0 ? (
                  testResults.map((testCase, index) => (
                    <Card key={index} className="bg-zinc-50/50 border-zinc-200 p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-zinc-900 font-semibold text-sm">Test Case {index + 1}</p>
                        <Badge variant="outline" className={testCase.passed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}>
                          {testCase.passed ? 'Passed' : 'Failed'}
                        </Badge>
                      </div>
                      <div className="space-y-3 font-mono text-[13px]">
                        <div>
                          <span className="text-zinc-500 mb-1 block">Input:</span>
                          <div className="bg-white border border-zinc-200 rounded-md px-3 py-2 text-zinc-800 break-all whitespace-pre-wrap">{testCase.input}</div>
                        </div>
                        <div>
                          <span className="text-zinc-500 mb-1 block">Expected Output:</span>
                          <div className="bg-white border border-zinc-200 rounded-md px-3 py-2 text-zinc-800 break-all whitespace-pre-wrap">{testCase.expectedOutput}</div>
                        </div>
                        <div>
                          <span className="text-zinc-500 mb-1 block">Actual Output:</span>
                          <div className={`bg-white border rounded-md px-3 py-2 break-all whitespace-pre-wrap ${testCase.passed ? 'border-emerald-200 text-emerald-800' : 'border-rose-200 text-rose-800'}`}>
                            {testCase.actualOutput || <span className="text-zinc-400 italic">Empty output</span>}
                          </div>
                        </div>
                        {testCase.stderr && (
                          <div>
                            <span className="text-rose-500 mb-1 block font-medium">Error:</span>
                            <div className="bg-rose-50 border border-rose-200 rounded-md px-3 py-2 text-rose-800 break-all whitespace-pre-wrap">{testCase.stderr}</div>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))
                ) : (
                  <div className="space-y-4">
                      {(problem?.testCases || [{ input: problem?.sampleInput, output: problem?.sampleOutput }]).map((tc: any, i: number) => (
                          <Card key={i} className="bg-zinc-50/50 border-zinc-200 p-4 shadow-sm">
                             <div className="flex items-center justify-between mb-3">
                                <p className="text-zinc-900 font-semibold text-sm">Test Case {i + 1}</p>
                                <Badge variant="outline" className="bg-zinc-100 text-zinc-500 border-zinc-200">Not Run Yet</Badge>
                             </div>
                             <div className="space-y-3 font-mono text-[13px]">
                                <div>
                                  <span className="text-zinc-500 mb-1 block">Input:</span>
                                  <div className="bg-white border border-zinc-200 rounded-md px-3 py-2 text-zinc-800 break-all whitespace-pre-wrap">{tc?.input}</div>
                                </div>
                                <div>
                                  <span className="text-zinc-500 mb-1 block">Expected Output:</span>
                                  <div className="bg-white border border-zinc-200 rounded-md px-3 py-2 text-zinc-800 break-all">{tc?.output}</div>
                                </div>
                             </div>
                          </Card>
                      ))}
                      <div className="text-center p-4">
                        <p className="text-zinc-500 text-sm">Click <span className="font-medium text-zinc-700">"Run & Test"</span> to execute your code against these test cases.</p>
                      </div>
                  </div>
                )}
                </div>
              </TabsContent>

              <TabsContent value="output" className="flex-1 overflow-y-auto p-4 m-0 bg-zinc-950">
                {output ? (
                  <pre className={`text-[13px] font-mono whitespace-pre-wrap leading-relaxed ${output.includes('failed') || output.includes('error') ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {output}
                  </pre>
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <p className="text-zinc-600 text-sm font-mono">Console output will appear here...</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>


          </div>
        </div>
      </div>
    </div>
  );
}
