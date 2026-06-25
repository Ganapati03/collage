import { ArrowLeft, Play, Send, Bookmark, CheckCircle } from 'lucide-react';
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
  const [code, setCode] = useState(STARTER_TEMPLATES['python'] || '// Write your code here');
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
            setCode(STARTER_TEMPLATES[data.runtimes[0].language] || '// Write your code here');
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
      const template = STARTER_TEMPLATES[newLang as keyof typeof STARTER_TEMPLATES] || '// Write your code here';
      setCode(template);
  };
  const [testResults, setTestResults] = useState<any[]>([]);
  const [allPassed, setAllPassed] = useState(false);

  const handleRun = async () => {
    setIsRunning(true);
    setActiveTab('testcases');
    setAllPassed(false);
    
    // Use AI-generated test cases if available, otherwise fall back to sample input
    const casesToRun = problem?.testCases?.length > 0 
        ? problem.testCases 
        : [{ input: problem?.sampleInput || '', output: problem?.sampleOutput || '' }];

    // HackerEarth style normalizer: strips array brackets, commas, quotes, and collapses spaces (preserves newlines)
    const normalizeCP = (str: string) => {
        if (!str) return '';
        return str.replace(/[\[\],"']/g, ' ')
                  .replace(/[^\S\r\n]+/g, ' ') // Collapse multiple spaces/tabs but NOT newlines
                  .split('\n')
                  .map(line => line.trim()) // Trim each line
                  .join('\n')
                  .trim();
    };

    try {
        const promises = casesToRun.map(async (testCase: any) => {
            try {
                const res = await fetch('/api/execute/run', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        language,
                        version: version,
                        source_code: code,
                        stdin: normalizeCP(testCase.input) // Pass normalized space-separated input to stdin
                    })
                });
                
                if (!res.ok) {
                    throw new Error(`Execution service returned status ${res.status}`);
                }
                
                const data = await res.json();
                const { stdout, stderr, compile_output, status } = data;
                
                const actualOutput = stdout?.trim() || '';
                const expectedOutput = testCase.output?.trim() || '';
                
                // HackerEarth-style robust comparison
                const actualNormalized = normalizeCP(actualOutput);
                const expectedNormalized = normalizeCP(expectedOutput);
                
                // If output matches perfectly, pass it even if it timed out (due to slow Java JVM startup times on Docker)
                const isCorrect = actualNormalized === expectedNormalized;
                const passed = (status === 'success' || (status === 'timeout' && isCorrect && actualNormalized !== '')) && isCorrect;
                
                const combinedStderr = [compile_output, stderr].filter(Boolean).join('\n');
                
                return {
                    input: testCase.input,
                    expectedOutput,
                    actualOutput,
                    stderr: combinedStderr,
                    status,
                    passed
                };
            } catch (error: any) {
                return {
                    input: testCase.input,
                    passed: false,
                    status: 'execution_failed',
                    stderr: error.message || 'Unknown error occurred'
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

  const handleSubmit = () => {
    setIsRunning(true);
    setTimeout(() => {
      setOutput('Submission functionality coming soon!\\nThis would run against hidden test cases.');
      setActiveTab('output');
      setIsRunning(false);
    }, 1000);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return 'text-[#2EC866] border-[#2EC866]';
      case 'medium':
        return 'text-orange-500 border-orange-500';
      case 'hard':
        return 'text-red-500 border-red-500';
      default:
        return 'text-gray-400 border-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      {/* Header */}
      <header className="bg-[#161b22] border-b border-[#30363d] px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-black hover:text-black"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <div>
              <h1 className="text-white">{problem?.title || 'Problem Title'}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={getDifficultyColor(problem?.difficulty)}>
                  {problem?.difficulty}
                </Badge>
                <span className="text-gray-400 text-sm">Acceptance: {problem?.acceptance}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-black hover:text-black">
              <Bookmark className="size-5" />
            </Button>
            <Select value={`${language}::${version}`} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-40 bg-[#0d1117] border-[#30363d] text-white">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent className="bg-[#161b22] border-[#30363d] text-white max-h-[300px]">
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
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Problem Description */}
        <div className="w-full lg:w-1/2 border-r border-[#30363d] overflow-y-auto">
          <div className="p-6">
            <Tabs defaultValue="description">
              <TabsList className="bg-[#161b22] border border-[#30363d]">
                <TabsTrigger value="description" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
                  Description
                </TabsTrigger>
                <TabsTrigger value="editorial" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
                  Editorial
                </TabsTrigger>
                <TabsTrigger value="solutions" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
                  Solutions
                </TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="mt-4 space-y-4">
                <div>
                  <h2 className="text-white mb-2">Problem Statement</h2>
                  <div className="text-gray-300 whitespace-pre-wrap">
                    {problem?.problemStatement || problem?.description || 'No description available.'}
                  </div>
                </div>

                {problem?.inputFormat && (
                  <div>
                    <h3 className="text-white mb-2 font-semibold">Input Format:</h3>
                    <p className="text-gray-300 whitespace-pre-wrap">{problem.inputFormat}</p>
                  </div>
                )}

                {problem?.outputFormat && (
                  <div>
                    <h3 className="text-white mb-2 font-semibold">Output Format:</h3>
                    <p className="text-gray-300 whitespace-pre-wrap">{problem.outputFormat}</p>
                  </div>
                )}

                {(problem?.sampleInput || problem?.sampleOutput) && (
                  <div>
                    <h3 className="text-white mb-2">Example:</h3>
                    <Card className="bg-[#161b22] border-[#30363d] p-4">
                      <pre className="text-gray-300 text-sm whitespace-pre-wrap">
                        <code>
{`Input:
${problem.sampleInput || ''}

Output:
${problem.sampleOutput || ''}`}
                        </code>
                      </pre>
                    </Card>
                  </div>
                )}

                {problem?.constraints && (
                  <div>
                    <h3 className="text-white mb-2">Constraints:</h3>
                    <pre className="text-gray-300 font-sans whitespace-pre-wrap">
                       {problem.constraints}
                    </pre>
                  </div>
                )}

                <div>
                  <h3 className="text-white mb-2">Topics:</h3>
                  <div className="flex flex-wrap gap-2">
                    {problem?.topics?.map((topic: string) => (
                      <Badge key={topic} variant="outline" className="border-[#30363d] text-gray-300">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="editorial" className="mt-4">
                <p className="text-gray-400">Editorial will be available after submission</p>
              </TabsContent>

              <TabsContent value="solutions" className="mt-4">
                <p className="text-gray-400">Community solutions will appear here</p>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Code Editor & Output */}
        <div className="w-full lg:w-1/2 flex flex-col">
          {/* Code Editor */}
          <div className="flex-1 flex flex-col">
            <div className="bg-[#161b22] border-b border-[#30363d] px-4 py-2">
              <p className="text-gray-300 text-sm">Code Editor</p>
            </div>
            <div className="flex-1 bg-[#0d1117] relative">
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
                  <div className="h-full w-full flex items-center justify-center bg-[#0d1117]">
                    <div className="w-6 h-6 border-2 border-[#2EC866] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                }
              />
            </div>
          </div>

          {/* Test Cases & Output */}
          <div className="h-64 border-t border-[#30363d]">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
              <div className="bg-[#161b22] border-b border-[#30363d] px-4">
                <TabsList className="bg-transparent border-0 h-auto p-0">
                  <TabsTrigger
                    value="testcases"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-[#2EC866] data-[state=active]:border-b-2 data-[state=active]:border-[#2EC866] rounded-none"
                  >
                    Test Cases
                  </TabsTrigger>
                  <TabsTrigger
                    value="output"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-[#2EC866] data-[state=active]:border-b-2 data-[state=active]:border-[#2EC866] rounded-none"
                  >
                    Output
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="testcases" className="flex-1 overflow-y-auto p-4 m-0">
                <div className="space-y-3">
                {testResults.length > 0 ? (
                  testResults.map((testCase, index) => (
                    <Card key={index} className="bg-[#161b22] border-[#30363d] p-3">
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-gray-400 text-sm">Case {index + 1}</p>
                        <Badge className={testCase.passed ? 'bg-[#2EC866] text-black' : 'bg-red-500 text-white'}>
                          {testCase.passed ? 'Passed' : 'Failed'}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <p className="text-gray-300 text-sm whitespace-pre-wrap"><span className="text-gray-500">Input:</span> {testCase.input}</p>
                        <p className="text-gray-300 text-sm whitespace-pre-wrap"><span className="text-gray-500">Expected:</span> {testCase.expectedOutput}</p>
                        <p className="text-gray-300 text-sm whitespace-pre-wrap"><span className="text-gray-500">Actual:</span> {testCase.actualOutput}</p>
                        {testCase.stderr && <p className="text-red-400 text-xs mt-1">{testCase.stderr}</p>}
                      </div>
                    </Card>
                  ))
                ) : (
                  <div className="space-y-3">
                      {/* Show initial test cases from problem if no run results yet */}
                      {(problem?.testCases || [{ input: problem?.sampleInput, output: problem?.sampleOutput }]).map((tc: any, i: number) => (
                          <Card key={i} className="bg-[#161b22] border-[#30363d] p-3 opacity-60">
                             <div className="flex items-start justify-between mb-2">
                                <p className="text-gray-400 text-sm">Case {i + 1}</p>
                                <Badge variant="outline" className="text-gray-400 border-gray-400">Not Run</Badge>
                             </div>
                             <div className="space-y-1">
                                <p className="text-gray-300 text-sm whitespace-pre-wrap"><span className="text-gray-500">Input:</span> {tc?.input}</p>
                                <p className="text-gray-300 text-sm whitespace-pre-wrap"><span className="text-gray-500">Expected:</span> {tc?.output}</p>
                             </div>
                          </Card>
                      ))}
                      <div className="text-center text-gray-500 text-sm mt-4">Click "Run & Test" to execute.</div>
                  </div>
                )}
                </div>
              </TabsContent>

              <TabsContent value="output" className="flex-1 overflow-y-auto p-4 m-0">
                {output ? (
                  <pre className="text-gray-300 text-sm font-mono whitespace-pre-wrap">{output}</pre>
                ) : (
                  <p className="text-gray-400 text-sm">Run your code to see the output</p>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Action Buttons */}
          <div className="bg-[#161b22] border-t border-[#30363d] px-4 py-3 flex items-center justify-between">
            <div className="text-gray-400 text-sm">
              {isRunning && 'Running...'}
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleRun}
                disabled={isRunning}
                variant="outline"
                className="border-[#30363d] text-black hover:bg-[#26a356]"
              >
                <Play className="size-4 mr-2" />
                Run & Test
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!allPassed || isRunning}
                className={`${allPassed ? 'bg-[#2EC866] hover:bg-[#26a356]' : 'bg-gray-600 cursor-not-allowed'} text-black transition-colors`}
              >
                <CheckCircle className="size-4 mr-2" />
                Submit
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
