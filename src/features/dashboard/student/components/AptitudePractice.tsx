import { ArrowLeft, BookOpen, Brain, MessageSquare, PieChart, Target, CheckCircle2, XCircle } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Real API Manager for Student Aptitude UI
const dataManager = {
  getAptitudeCategories: async () => {
    let stats: Record<string, number> = {};
    try {
        const res = await fetch('/api/aptitude-questions/stats');
        if (res.ok) {
            stats = await res.json();
        }
    } catch (e) {
        console.error("Failed to fetch category stats", e);
    }

    return [
      {
        id: '1',
        title: 'Quantitative',
        description: 'Test your mathematical and logical reasoning skills.',
        iconName: 'PieChart',
        color: 'text-rose-500',
        bgColor: 'bg-rose-50',
        questions: stats['Quantitative'] || 0
      },
      {
        id: '2',
        title: 'Logical',
        description: 'Evaluate your ability to analyze and solve complex problems.',
        iconName: 'Brain',
        color: 'text-blue-500',
        bgColor: 'bg-blue-50',
        questions: stats['Logical'] || 0
      },
      {
        id: '3',
        title: 'Verbal',
        description: 'Assess your language comprehension and grammar.',
        iconName: 'MessageSquare',
        color: 'text-purple-500',
        bgColor: 'bg-purple-50',
        questions: stats['Verbal'] || 0
      },
      {
        id: '4',
        title: 'Programming',
        description: 'Test your core programming concepts and debugging skills.',
        iconName: 'Code',
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-50',
        questions: stats['Programming'] || 0
      }
    ];
  },
  getAptitudeQuestions: async (topic: string) => {
    try {
      const res = await fetch(`/api/aptitude-questions?topic=${topic}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      return data;
    } catch (e) {
      console.error(e);
      return [];
    }
  }
};

interface AptitudePracticeProps {
  onNavigate: (screen: string) => void;
  onBack: () => void;
}

const getIcon = (name: string) => {
  const map: any = {
      'PieChart': PieChart,
      'Brain': Brain,
      'MessageSquare': MessageSquare,
      'BookOpen': BookOpen,
      'Target': Target,
  };
  return map[name] || PieChart;
};

export function AptitudePractice({ onNavigate, onBack }: AptitudePracticeProps) {
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  // Quiz Mode State
  const [userAnswers, setUserAnswers] = useState<{[key: number]: number}>({}); // qIndex -> optionIndex
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadCategories();
    window.addEventListener('dataUpdate', loadCategories);
    return () => window.removeEventListener('dataUpdate', loadCategories);
  }, []);

  const loadCategories = async () => {
    const data = await dataManager.getAptitudeCategories();
    setCategories(data);
  };

  const handleSelectCategory = async (category: any) => {
      setSelectedCategory(category);
      const q = await dataManager.getAptitudeQuestions(category.title);
      setQuestions(q);
      resetQuizState();
  };

  const resetQuizState = () => {
      setCurrentQuestionIndex(0);
      setUserAnswers({});
      setIsQuizSubmitted(false);
  }

  const handleOptionSelect = (optionIndex: number) => {
      if (isQuizSubmitted) return;
      setUserAnswers(prev => ({
          ...prev,
          [currentQuestionIndex]: optionIndex
      }));
  };

  const calculateScore = () => {
      let score = 0;
      questions.forEach((q, idx) => {
          const correctIndex = q.correctOptionIndex ?? q.correctAnswer;
          if (userAnswers[idx] === correctIndex) {
              score++;
          }
      });
      return score;
  };

  const submitQuizToBackend = async () => {
      if (!confirm("Are you sure you want to submit your quiz?")) return;
      setIsSubmitting(true);
      
      try {
          const score = calculateScore();
          const percentage = Math.round((score / questions.length) * 100);
          
          const answersPayload = questions.map((q, idx) => {
              const userAnswerIndex = userAnswers[idx];
              const correctIndex = q.correctOptionIndex ?? q.correctAnswer;
              return {
                  // Fallback ID if mock data doesn't have MongoDB _id
                  questionId: q._id || '000000000000000000000000',
                  selectedOption: userAnswerIndex !== undefined ? userAnswerIndex : -1,
                  isCorrect: userAnswerIndex === correctIndex
              };
          });

          const payload = {
              topic: selectedCategory.title,
              score,
              totalQuestions: questions.length,
              percentage,
              answers: answersPayload
          };

          const res = await fetch('/api/aptitude-results', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
          });

          if (!res.ok) {
              console.error('Failed to save results to database');
          }
      } catch (e) {
          console.error('Error saving quiz results', e);
      } finally {
          setIsSubmitting(false);
          setIsQuizSubmitted(true);
      }
  };

  if (selectedCategory) {
      if (isQuizSubmitted) {
          // Results View
          const score = calculateScore();
          const percentage = Math.round((score / questions.length) * 100);
          
          return (
             <div className="flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-300">
                <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
                    <div className="flex items-center gap-4">
                         <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => setSelectedCategory(null)}
                            className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
                          >
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <div>
                          <h1 className="text-xl font-bold text-zinc-900">{selectedCategory.title}</h1>
                          <p className="text-sm text-zinc-500">Quiz Results</p>
                        </div>
                    </div>
                </Card>

                <main className="max-w-3xl mx-auto w-full space-y-6">
                    <Card className="bg-white border-zinc-200 p-8 rounded-2xl shadow-sm text-center">
                        <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Target className="w-10 h-10 text-rose-500" />
                        </div>
                        <h2 className="text-2xl text-zinc-900 font-bold mb-2">Quiz Completed!</h2>
                        <div className="text-6xl font-black text-rose-500 mb-4">{percentage}%</div>
                        <p className="text-zinc-500 text-lg">You scored <span className="font-bold text-zinc-900">{score}</span> out of <span className="font-bold text-zinc-900">{questions.length}</span></p>
                        <Button 
                          className="mt-8 bg-rose-500 text-white hover:bg-rose-600 shadow-sm shadow-rose-500/20 px-8 py-6 text-lg rounded-xl" 
                          onClick={() => setSelectedCategory(null)}
                        >
                            Back to Categories
                        </Button>
                    </Card>

                    <div className="space-y-4">
                        <h3 className="text-zinc-900 text-xl font-bold px-2">Review Answers</h3>
                        {questions.map((q, idx) => {
                            const userAnswer = userAnswers[idx];
                            const correctIndex = q.correctOptionIndex ?? q.correctAnswer;
                            const isCorrect = userAnswer === correctIndex;
                            const isUnanswered = userAnswer === undefined;
                            
                            return (
                                <Card key={idx} className={`bg-white border-2 p-6 rounded-2xl shadow-sm ${isCorrect ? 'border-emerald-100' : isUnanswered ? 'border-zinc-200' : 'border-rose-100'}`}>
                                    <div className="flex items-start gap-4 mb-6">
                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isCorrect ? 'bg-emerald-100 text-emerald-600' : isUnanswered ? 'bg-zinc-100 text-zinc-400' : 'bg-rose-100 text-rose-600'}`}>
                                        {isCorrect ? <CheckCircle2 className="w-5 h-5" /> : isUnanswered ? <span className="font-bold">{idx + 1}</span> : <XCircle className="w-5 h-5" />}
                                      </div>
                                      <h4 className="text-zinc-900 font-semibold text-lg leading-snug pt-1">
                                          {q.title || q.questionText || q.question}
                                      </h4>
                                    </div>
                                    
                                    <div className="space-y-3 pl-12">
                                        {q.options?.map((opt: string, optIdx: number) => {
                                            let style = "bg-zinc-50 border-zinc-200 text-zinc-600";
                                            // Highlight logic
                                            if (optIdx === correctIndex) style = "bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500";
                                            else if (optIdx === userAnswer && !isCorrect) style = "bg-rose-50 border-rose-500 text-rose-800 ring-1 ring-rose-500";
                                            
                                            return (
                                                <div key={optIdx} className={`p-4 rounded-xl border ${style} flex justify-between items-center transition-all`}>
                                                    <div className="flex items-center gap-3">
                                                      <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 
                                                        ${optIdx === correctIndex ? 'border-emerald-500 text-emerald-600 bg-white' : 
                                                          optIdx === userAnswer && !isCorrect ? 'border-rose-500 text-rose-600 bg-white' : 
                                                          'border-zinc-300 text-zinc-400 bg-white'}`}>
                                                          {String.fromCharCode(65 + optIdx)}
                                                      </div>
                                                      <span className={optIdx === correctIndex || optIdx === userAnswer ? "font-semibold" : ""}>{opt}</span>
                                                    </div>
                                                    
                                                    {optIdx === correctIndex && <span className="text-emerald-600 text-xs font-bold uppercase tracking-wider bg-white px-2 py-1 rounded-md border border-emerald-200 shadow-sm">Correct Answer</span>}
                                                    {optIdx === userAnswer && !isCorrect && <span className="text-rose-600 text-xs font-bold uppercase tracking-wider bg-white px-2 py-1 rounded-md border border-rose-200 shadow-sm">Your Answer</span>}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="mt-6 ml-12 p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                                        <p className="text-sm text-zinc-600"><span className="text-zinc-900 font-bold flex items-center gap-2 mb-1"><BookOpen className="w-4 h-4 text-rose-500" /> Explanation</span> {q.explanation}</p>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                </main>
             </div>
          );
      }

      // Question View
      const currentQuestion = questions[currentQuestionIndex];
      const progressPercentage = ((currentQuestionIndex) / questions.length) * 100;
      
      return (
        <div className="flex flex-col gap-6 h-[calc(100vh-8rem)] min-h-[600px] animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm shrink-0">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedCategory(null)}
                            className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
                        >
                            <ArrowLeft className="size-5" />
                        </Button>
                        <div>
                            <h1 className="text-zinc-900 text-xl font-bold">{selectedCategory.title}</h1>
                            <p className="text-zinc-500 text-sm">Question {currentQuestionIndex + 1} of {questions.length}</p>
                        </div>
                    </div>
                    <div className="text-right hidden sm:block">
                      <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200">
                        Quiz in progress
                      </Badge>
                    </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-rose-500 h-full transition-all duration-300 ease-in-out" 
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
            </Card>

            <main className="max-w-3xl mx-auto w-full flex-1 flex flex-col">
                {questions.length === 0 ? (
                    <div className="text-center text-zinc-500 py-20 bg-white border border-zinc-200 rounded-2xl shadow-sm">
                        <div className="w-16 h-16 bg-zinc-50 border border-zinc-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <BookOpen className="w-8 h-8 text-zinc-300" />
                        </div>
                        <p className="text-lg">No questions available in this category yet.</p>
                        <Button variant="outline" className="mt-6" onClick={() => setSelectedCategory(null)}>Go Back</Button>
                    </div>
                ) : (
                    currentQuestion && (
                        <div className="space-y-6 flex-1 flex flex-col">
                            <Card className="bg-white border-zinc-200 p-8 rounded-2xl shadow-sm flex-1">
                                <div className="flex items-start gap-4 mb-8">
                                  <div className="w-10 h-10 bg-zinc-100 rounded-xl flex items-center justify-center shrink-0">
                                    <span className="font-bold text-zinc-500">{currentQuestionIndex + 1}</span>
                                  </div>
                                  <h2 className="text-zinc-900 text-xl font-bold leading-relaxed pt-1.5">
                                      {currentQuestion.title || currentQuestion.questionText || currentQuestion.question}
                                  </h2>
                                </div>
                                
                                <div className="space-y-4">
                                    {currentQuestion.options?.map((option: string, idx: number) => {
                                        const isSelected = userAnswers[currentQuestionIndex] === idx;
                                        return (
                                            <div 
                                                key={idx}
                                                onClick={() => handleOptionSelect(idx)}
                                                className={`p-5 rounded-xl border-2 cursor-pointer transition-all ${
                                                    isSelected 
                                                        ? 'bg-rose-50 border-rose-500 ring-4 ring-rose-500/10'
                                                        : 'bg-white border-zinc-200 hover:border-rose-300 hover:bg-zinc-50'
                                                }`}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold shrink-0
                                                        ${isSelected ? 'border-rose-500 text-rose-600 bg-white' : 'border-zinc-300 text-zinc-500 bg-zinc-50'}
                                                    `}>
                                                        {String.fromCharCode(65 + idx)}
                                                    </div>
                                                    <p className={`text-lg ${isSelected ? 'text-rose-900 font-medium' : 'text-zinc-700'}`}>{option}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </Card>

                            <div className="flex justify-between items-center py-2 shrink-0">
                                <Button 
                                    variant="outline"
                                    className="border-zinc-200 text-zinc-700 bg-white hover:bg-zinc-50"
                                    disabled={currentQuestionIndex === 0}
                                    onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                                >
                                    Previous Question
                                </Button>

                                <div className="text-sm font-medium text-zinc-500">
                                  {Object.keys(userAnswers).length} of {questions.length} answered
                                </div>

                                {currentQuestionIndex === questions.length - 1 ? (
                                     <Button 
                                        className="bg-zinc-900 text-white hover:bg-zinc-800 shadow-sm"
                                        disabled={isSubmitting}
                                        onClick={submitQuizToBackend}
                                    >
                                        {isSubmitting ? 'Saving...' : 'Submit Quiz'}
                                    </Button>
                                ) : (
                                    <Button 
                                        className="bg-rose-500 text-white hover:bg-rose-600 shadow-sm shadow-rose-500/20"
                                        onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                                    >
                                        Next Question
                                    </Button>
                                )}
                            </div>
                        </div>
                    )
                )}
            </main>
        </div>
      );
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900">Aptitude Practice</h1>
              <p className="text-sm text-zinc-500">Master all aptitude sections for placement tests</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Badge variant="secondary" className="bg-rose-50 text-rose-700 border border-rose-100">
            {categories.reduce((acc, c) => acc + (c.questions || 0), 0)}+ Questions
          </Badge>
          <Badge variant="outline" className="border-zinc-200 text-zinc-600 bg-zinc-50">
            {categories.length} Topics
          </Badge>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((category) => {
          const Icon = getIcon(category.iconName || 'PieChart');
          return (
            <Card
              key={category._id || category.id}
              className="bg-white border-zinc-200 p-6 rounded-2xl hover:border-rose-300 hover:shadow-md transition-all cursor-pointer group"
              onClick={() => handleSelectCategory(category)}
            >
              <div className="flex items-start gap-5">
                <div className={`p-4 rounded-xl ${category.bgColor || 'bg-rose-50'} transition-transform group-hover:scale-110 group-hover:-rotate-3`}>
                  <Icon className={`w-8 h-8 ${category.color || 'text-rose-500'}`} />
                </div>
                <div className="flex-1">
                  <h2 className="text-zinc-900 text-lg font-bold mb-1.5 group-hover:text-rose-600 transition-colors">{category.title}</h2>
                  <p className="text-zinc-500 text-sm mb-4 leading-relaxed">{category.description}</p>
                  
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-zinc-500 font-medium">Practice Set</span>
                    <div className="w-1 h-1 bg-zinc-300 rounded-full"></div>
                    <span className="text-rose-600 font-semibold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                      {category.questions || 0} Questions
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
