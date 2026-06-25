"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Clock, CheckCircle2, ChevronRight, ChevronLeft } from "lucide-react";
import ProctoringWrapper from "@/components/proctoring/ProctoringWrapper";

export default function TakeMockTestPage() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  
  const [test, setTest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchTest = async () => {
      try {
        const res = await fetch(`/api/mock-tests/${id}`);
        const data = await res.json();
        if (data.test) {
          setTest(data.test);
          setTimeLeft(data.test.duration * 60); // convert mins to seconds
        }
      } catch (e) {
        console.error("Failed to fetch test", e);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchTest();
    }
  }, [id]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || submitting) return;
    
    const timerId = setInterval(() => {
      setTimeLeft(prev => {
        if (prev !== null && prev <= 1) {
          clearInterval(timerId);
          handleSubmit(); // Auto-submit when time is up
          return 0;
        }
        return prev ? prev - 1 : 0;
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft, submitting]);

  const handleSubmit = async () => {
    if (submitting || !test) return;
    setSubmitting(true);
    
    try {
      const timeTaken = (test.duration * 60) - (timeLeft || 0);
      const res = await fetch(`/api/mock-tests/${test._id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, timeTaken })
      });
      
      const data = await res.json();
      if (res.ok) {
        // Redirect to analytics page on successful submission
        router.push("/dashboard/student/analytics");
      } else {
        alert("Failed to submit test: " + data.error);
        setSubmitting(false);
      }
    } catch (e) {
      console.error(e);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col min-h-screen bg-zinc-50 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="flex-1 flex flex-col min-h-screen bg-zinc-50 items-center justify-center">
        <h2>Test not found</h2>
      </div>
    );
  }

  const currentQuestion = test.questions[currentQuestionIdx];
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <ProctoringWrapper examId={test._id} examType="MockTest">
      <div className="flex flex-col h-full w-full max-w-5xl mx-auto p-4 md:p-8">
          
          {/* Test Header */}
          <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm flex items-center justify-between mb-6 shrink-0 mt-8">
            <div>
              <h1 className="text-xl font-bold text-zinc-900">{test.title}</h1>
              <p className="text-sm text-zinc-500 mt-1">Question {currentQuestionIdx + 1} of {test.questions.length}</p>
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono font-bold text-lg ${timeLeft && timeLeft < 300 ? 'bg-red-50 text-red-600 border border-red-200 animate-pulse' : 'bg-zinc-100 text-zinc-800'}`}>
              <Clock className="w-5 h-5" />
              {timeLeft !== null ? formatTime(timeLeft) : "--:--"}
            </div>
          </div>

          {/* Question Area */}
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm flex-1 flex flex-col overflow-hidden mb-6">
            <div className="p-8 border-b border-zinc-100 flex-1 overflow-y-auto">
              <span className="inline-block px-3 py-1 bg-blue-50 text-blue-600 rounded-md text-xs font-semibold uppercase tracking-wider mb-4">
                {currentQuestion.topic}
              </span>
              <h2 className="text-xl font-medium text-slate-900 whitespace-pre-wrap leading-relaxed">
                {currentQuestion.questionText}
              </h2>

              {currentQuestion.type === 'coding' ? (
                <div className="mt-8 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sample Input</h4>
                      <pre className="text-sm font-mono text-slate-800 whitespace-pre-wrap">{currentQuestion.sampleInput || "N/A"}</pre>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sample Output</h4>
                      <pre className="text-sm font-mono text-slate-800 whitespace-pre-wrap">{currentQuestion.sampleOutput || "N/A"}</pre>
                    </div>
                  </div>
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Your Code</label>
                    <textarea 
                      className="w-full h-64 p-4 font-mono text-sm bg-slate-900 text-slate-100 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                      placeholder="// Write your code here..."
                      value={answers[currentQuestionIdx] || ""}
                      onChange={(e) => setAnswers(prev => ({ ...prev, [currentQuestionIdx]: e.target.value as any }))}
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-8 space-y-3">
                  {currentQuestion.options?.map((opt: string, optIdx: number) => {
                    const isSelected = answers[currentQuestionIdx] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        onClick={() => setAnswers(prev => ({ ...prev, [currentQuestionIdx]: optIdx }))}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                          isSelected 
                            ? "border-indigo-600 bg-indigo-50/50" 
                            : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"
                        }`}
                      >
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-indigo-600" : "border-slate-300"
                        }`}>
                          {isSelected && <div className="w-3 h-3 rounded-full bg-indigo-600" />}
                        </div>
                        <span className={isSelected ? "text-indigo-900 font-medium" : "text-slate-700"}>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            
            {/* Footer Navigation */}
            <div className="p-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between shrink-0">
              <button
                onClick={() => setCurrentQuestionIdx(prev => Math.max(0, prev - 1))}
                disabled={currentQuestionIdx === 0}
                className="flex items-center px-4 py-2 text-zinc-600 font-medium disabled:opacity-50 hover:text-zinc-900"
              >
                <ChevronLeft className="w-5 h-5 mr-1" /> Previous
              </button>
              
              {currentQuestionIdx === test.questions.length - 1 ? (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex items-center px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-70"
                >
                  {submitting ? "Submitting..." : "Submit Test"} <CheckCircle2 className="w-5 h-5 ml-2" />
                </button>
              ) : (
                <button
                  onClick={() => setCurrentQuestionIdx(prev => Math.min(test.questions.length - 1, prev + 1))}
                  className="flex items-center px-6 py-2.5 bg-zinc-900 text-white rounded-lg font-medium hover:bg-zinc-800 transition-colors"
                >
                  Next <ChevronRight className="w-5 h-5 ml-1" />
                </button>
              )}
            </div>
          </div>

      </div>
    </ProctoringWrapper>
  );
}

