"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save, X, Code, FileText } from "lucide-react";

export default function CreateExamPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [company, setCompany] = useState("");
  
  const [questions, setQuestions] = useState<any[]>([]);

  const addMCQ = () => {
    setQuestions([
      ...questions, 
      { type: 'mcq', questionText: '', options: ['', '', '', ''], correctOption: 0, topic: 'Aptitude' }
    ]);
  };

  const addCoding = () => {
    setQuestions([
      ...questions, 
      { type: 'coding', questionText: '', sampleInput: '', sampleOutput: '', topic: 'Technical' }
    ]);
  };

  const removeQuestion = (index: number) => {
    const updated = [...questions];
    updated.splice(index, 1);
    setQuestions(updated);
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const updateOption = (qIndex: number, optIndex: number, value: string) => {
    const updated = [...questions];
    updated[qIndex].options[optIndex] = value;
    setQuestions(updated);
  };

  const handleSave = async () => {
    if (!title || !duration || questions.length === 0) {
      alert("Please fill in the title, duration, and add at least one question.");
      return;
    }
    
    setSubmitting(true);
    try {
      const res = await fetch("/api/mock-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          duration: Number(duration),
          company,
          questions
        })
      });
      
      if (res.ok) {
        router.push("/dashboard/officer/assessments");
      } else {
        const data = await res.json();
        alert("Failed to create exam: " + data.error);
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative pb-24">
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-indigo-50/50 to-transparent -z-10 pointer-events-none" />
      
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Exam Builder</h1>
            <p className="text-slate-500 mt-2 text-base">Design a custom mock exam with multiple-choice and coding sections.</p>
          </div>
          <div className="flex gap-3 relative z-10">
            <button 
              onClick={() => router.back()}
              className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              disabled={submitting}
              className="flex items-center px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4 mr-2" />
              {submitting ? "Publishing..." : "Publish Exam"}
            </button>
          </div>
        </div>

        {/* Basic Info */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">General Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Exam Title *</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. TCS NQT Pattern 2026"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Duration (in minutes) *</label>
              <input 
                type="number" 
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. 60"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Target Company (Optional)</label>
              <input 
                type="text" 
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g. TCS, Infosys, Amazon"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Description</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                placeholder="Describe the exam contents..."
              />
            </div>
          </div>
        </div>

        {/* Questions Builder */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Questions ({questions.length})</h2>
            <div className="flex gap-3">
              <button onClick={addMCQ} className="flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-semibold hover:bg-blue-100 transition-colors">
                <FileText className="w-4 h-4 mr-2" /> Add MCQ
              </button>
              <button onClick={addCoding} className="flex items-center px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-semibold hover:bg-emerald-100 transition-colors">
                <Code className="w-4 h-4 mr-2" /> Add Coding
              </button>
            </div>
          </div>

          {questions.map((q, qIndex) => (
            <div key={qIndex} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                    {qIndex + 1}
                  </span>
                  <span className="font-semibold text-slate-700">
                    {q.type === 'mcq' ? 'Multiple Choice Question' : 'Written Coding Question'}
                  </span>
                </div>
                <button 
                  onClick={() => removeQuestion(qIndex)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex gap-4">
                  <div className="flex-1 space-y-2">
                    <label className="text-sm font-semibold text-slate-700">
                      {q.type === 'mcq' ? 'Question Text' : 'Problem Statement'}
                    </label>
                    <textarea 
                      value={q.questionText}
                      onChange={(e) => updateQuestion(qIndex, 'questionText', e.target.value)}
                      rows={q.type === 'mcq' ? 2 : 4}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none font-medium text-slate-900"
                      placeholder="Type the question..."
                    />
                  </div>
                  <div className="w-48 space-y-2 shrink-0">
                    <label className="text-sm font-semibold text-slate-700">Topic Section</label>
                    <select 
                      value={q.topic}
                      onChange={(e) => updateQuestion(qIndex, 'topic', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="Aptitude">Aptitude</option>
                      <option value="Logical">Logical</option>
                      <option value="Grammar">Grammar</option>
                      <option value="Technical">Technical</option>
                      <option value="Coding">Coding</option>
                    </select>
                  </div>
                </div>

                {q.type === 'mcq' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {q.options.map((opt: string, oIndex: number) => (
                      <div key={oIndex} className={`flex items-center p-3 rounded-xl border-2 transition-colors ${q.correctOption === oIndex ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200'}`}>
                        <input 
                          type="radio" 
                          name={`correct-${qIndex}`} 
                          checked={q.correctOption === oIndex}
                          onChange={() => updateQuestion(qIndex, 'correctOption', oIndex)}
                          className="w-5 h-5 text-emerald-600 border-slate-300 focus:ring-emerald-500 mr-4 cursor-pointer"
                        />
                        <input 
                          type="text"
                          value={opt}
                          onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                          placeholder={`Option ${oIndex + 1}`}
                          className="flex-1 bg-transparent border-none outline-none text-slate-900 font-medium placeholder-slate-400"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Sample Input (Optional)</label>
                      <textarea 
                        value={q.sampleInput}
                        onChange={(e) => updateQuestion(qIndex, 'sampleInput', e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 bg-slate-900 text-slate-200 font-mono text-sm rounded-xl border-none focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                        placeholder="e.g. 5&#10;1 2 3 4 5"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Sample Output (Optional)</label>
                      <textarea 
                        value={q.sampleOutput}
                        onChange={(e) => updateQuestion(qIndex, 'sampleOutput', e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 bg-slate-900 text-slate-200 font-mono text-sm rounded-xl border-none focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                        placeholder="e.g. 15"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {questions.length === 0 && (
            <div className="text-center py-20 bg-slate-50/50 rounded-2xl border border-dashed border-slate-300">
              <p className="text-slate-500 font-medium">Click "Add MCQ" or "Add Coding" to start building your exam.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
