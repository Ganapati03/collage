"use client";

import { useState, useEffect } from 'react';
import { Plus, Search, Loader2, Trash2, Edit2, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';

interface Question {
  _id: string;
  title: string;
  topic: 'Quantitative' | 'Logical' | 'Verbal' | 'Programming';
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export default function AdminAptitudeManagement() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    topic: 'Quantitative',
    options: ['', '', '', ''],
    correctOptionIndex: 0,
    explanation: '',
    difficulty: 'Medium'
  });

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/aptitude-questions');
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to fetch questions. Ensure MongoDB is running.');
      }
      const data = await res.json();
      setQuestions(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const handleGenerateWithAI = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/officer/aptitude-questions/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          topic: formData.topic,
          difficulty: formData.difficulty
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate question");
      }

      setFormData({
        title: data.title || "",
        topic: formData.topic,
        difficulty: formData.difficulty,
        options: data.options && data.options.length === 4 ? data.options : ["", "", "", ""],
        correctOptionIndex: typeof data.correctOptionIndex === 'number' ? data.correctOptionIndex : 0,
        explanation: data.explanation || ""
      });
      
    } catch (error: any) {
      console.error("AI Generation error:", error);
      alert(error.message || "An error occurred while generating the question.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEditClick = (question: Question) => {
    setFormData({
      title: question.title,
      topic: question.topic,
      options: question.options && question.options.length === 4 ? question.options : ['', '', '', ''],
      correctOptionIndex: typeof question.correctOptionIndex === 'number' ? question.correctOptionIndex : 0,
      explanation: question.explanation || '',
      difficulty: question.difficulty
    });
    setEditingId(question._id);
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleOpenCreateModal = () => {
    setFormData({
      title: '',
      topic: 'Quantitative',
      options: ['', '', '', ''],
      correctOptionIndex: 0,
      explanation: '',
      difficulty: 'Medium'
    });
    setEditingId(null);
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    
    try {
      const url = isEditMode && editingId ? `/api/aptitude-questions/${editingId}` : '/api/aptitude-questions';
      const method = isEditMode ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save question');
      }

      await fetchQuestions();
      setIsModalOpen(false);
      // Reset form
      setFormData({
        title: '',
        topic: 'Quantitative',
        options: ['', '', '', ''],
        correctOptionIndex: 0,
        explanation: '',
        difficulty: 'Medium'
      });
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    
    try {
      const res = await fetch(`/api/aptitude-questions/${id}`, {
        method: 'DELETE'
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete question');
      }

      setQuestions(prev => prev.filter(q => q._id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Aptitude Question Bank</h1>
          <p className="text-zinc-500 mt-1">Manage the database of questions used for student practice.</p>
        </div>
        <Button 
            onClick={handleOpenCreateModal}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 px-6 rounded-xl shadow-sm"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Question
        </Button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-sm font-bold">{error}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={fetchQuestions} className="text-rose-700 hover:bg-rose-100">
                <RefreshCw className="w-4 h-4 mr-2" /> Retry
            </Button>
        </div>
      )}

      {/* Main Content Area */}
      <Card className="flex-1 bg-white border-zinc-200 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-0">
        
        {/* Toolbar */}
        <div className="p-4 border-b border-zinc-100 flex items-center gap-4 shrink-0">
            <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <Input 
                    placeholder="Search questions..." 
                    className="pl-9 bg-zinc-50 border-zinc-200 rounded-lg focus-visible:ring-blue-500"
                />
            </div>
        </div>

        {/* Data Table */}
        <div className="flex-1 overflow-auto hide-scrollbar relative">
            {loading ? (
                <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-10">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            ) : questions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-zinc-500 space-y-3 py-12">
                    <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center">
                        <DatabaseIcon className="w-8 h-8 text-zinc-300" />
                    </div>
                    <p className="font-bold">No questions found in database.</p>
                </div>
            ) : (
                <table className="w-full text-sm text-left whitespace-nowrap">
                    <thead className="text-xs text-zinc-500 uppercase bg-zinc-50 sticky top-0 z-10">
                        <tr>
                            <th className="px-6 py-4 font-bold border-b border-zinc-100">Question</th>
                            <th className="px-6 py-4 font-bold border-b border-zinc-100">Topic</th>
                            <th className="px-6 py-4 font-bold border-b border-zinc-100">Difficulty</th>
                            <th className="px-6 py-4 font-bold border-b border-zinc-100 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                        {questions.map((q) => (
                            <tr key={q._id} className="hover:bg-zinc-50 transition-colors">
                                <td className="px-6 py-4 max-w-md">
                                    <p className="font-bold text-zinc-900 truncate">{q.title}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-50 font-bold border-none">
                                        {q.topic}
                                    </Badge>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`font-bold ${q.difficulty === 'Easy' ? 'text-emerald-600' : q.difficulty === 'Medium' ? 'text-amber-600' : 'text-rose-600'}`}>
                                        {q.difficulty}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button 
                                      onClick={() => handleEditClick(q)} 
                                      className="text-zinc-400 hover:text-blue-600 p-2 transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(q._id)} className="text-zinc-400 hover:text-rose-600 p-2 transition-colors ml-2">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
      </Card>

      {/* Add Question Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between shrink-0">
                <h3 className="text-lg font-bold text-zinc-900">
                  {isEditMode ? "Edit Question" : "Add New Question"}
                </h3>
                <div className="flex items-center gap-3">
                    {!isEditMode && (
                    <Button 
                        onClick={handleGenerateWithAI} 
                        disabled={isGenerating}
                        className="bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-500/20 rounded-xl"
                        size="sm"
                    >
                        {isGenerating ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                            <Sparkles className="w-4 h-4 mr-2" />
                        )}
                        {isGenerating ? "Generating..." : "Generate with AI"}
                    </Button>
                    )}
                    <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:bg-zinc-100 p-2 rounded-full transition-colors">
                        <XIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 hide-scrollbar">
                <form id="question-form" onSubmit={handleSubmit} className="space-y-6">
                    
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-zinc-700">Question Title</label>
                        <Textarea 
                            required
                            value={formData.title}
                            onChange={e => setFormData({...formData, title: e.target.value})}
                            placeholder="e.g., If a train travels 60km in 45 minutes..."
                            className="resize-none h-20 bg-zinc-50 border-zinc-200 rounded-xl focus-visible:ring-blue-500"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-zinc-700">Topic</label>
                            <select 
                                value={formData.topic}
                                onChange={e => setFormData({...formData, topic: e.target.value as any})}
                                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 text-sm font-medium focus:ring-1 focus:ring-blue-500 outline-none"
                            >
                                <option value="Quantitative">Quantitative</option>
                                <option value="Logical">Logical</option>
                                <option value="Verbal">Verbal</option>
                                <option value="Programming">Programming</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-zinc-700">Difficulty</label>
                            <select 
                                value={formData.difficulty}
                                onChange={e => setFormData({...formData, difficulty: e.target.value as any})}
                                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 text-sm font-medium focus:ring-1 focus:ring-blue-500 outline-none"
                            >
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-sm font-bold text-zinc-700">Options & Correct Answer</label>
                        <p className="text-xs text-zinc-500 -mt-2 mb-2">Select the radio button next to the correct option.</p>
                        
                        {formData.options.map((opt, idx) => (
                            <div key={idx} className={`flex items-center gap-3 p-2 rounded-xl border ${formData.correctOptionIndex === idx ? 'bg-blue-50 border-blue-200' : 'bg-white border-zinc-200'}`}>
                                <input 
                                    type="radio" 
                                    name="correctOption" 
                                    checked={formData.correctOptionIndex === idx}
                                    onChange={() => setFormData({...formData, correctOptionIndex: idx})}
                                    className="ml-2 accent-blue-600 w-4 h-4"
                                />
                                <Input 
                                    required
                                    value={opt}
                                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                                    placeholder={`Option ${idx + 1}`}
                                    className={`flex-1 border-none bg-transparent shadow-none focus-visible:ring-0 ${formData.correctOptionIndex === idx ? 'font-bold text-blue-900' : ''}`}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-zinc-700">Explanation (Optional)</label>
                        <Textarea 
                            value={formData.explanation}
                            onChange={e => setFormData({...formData, explanation: e.target.value})}
                            placeholder="Explain why the answer is correct..."
                            className="resize-none h-20 bg-zinc-50 border-zinc-200 rounded-xl focus-visible:ring-blue-500"
                        />
                    </div>

                </form>
            </div>

            <div className="p-4 border-t border-zinc-100 bg-zinc-50 flex justify-end gap-3 shrink-0">
                <Button variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl font-bold border-zinc-200 text-zinc-600 hover:bg-zinc-100">
                    Cancel
                </Button>
                <Button type="submit" form="question-form" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold px-8 shadow-sm">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Save to Database
                </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// Icons
function DatabaseIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"/>
      <path d="M3 5V19A9 3 0 0 0 21 19V5"/>
      <path d="M3 12A9 3 0 0 0 21 12"/>
    </svg>
  );
}

function XIcon(props: any) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
        </svg>
    );
}
