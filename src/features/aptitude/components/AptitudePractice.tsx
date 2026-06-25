import { ArrowLeft, BookOpen, Brain, MessageSquare, PieChart, Target } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Temporary mock for dataManager so the UI works
const dataManager = {
  getAptitudeCategories: async () => {
    return [
      {
        id: '1',
        title: 'Quantitative Aptitude',
        description: 'Test your mathematical and logical reasoning skills.',
        iconName: 'PieChart',
        color: 'text-[#2EC866]',
        bgColor: 'bg-[#2EC866]/10',
        questions: 15
      },
      {
        id: '2',
        title: 'Logical Reasoning',
        description: 'Evaluate your ability to analyze and solve complex problems.',
        iconName: 'Brain',
        color: 'text-blue-500',
        bgColor: 'bg-blue-500/10',
        questions: 20
      },
      {
        id: '3',
        title: 'Verbal Ability',
        description: 'Assess your language comprehension and grammar.',
        iconName: 'MessageSquare',
        color: 'text-purple-500',
        bgColor: 'bg-purple-500/10',
        questions: 10
      }
    ];
  },
  getAptitudeQuestions: async (categoryTitle: string) => {
    // Return mock questions based on the category
    return [
      {
        questionText: 'What is the next number in the sequence: 2, 6, 12, 20, 30, ...?',
        options: ['40', '42', '44', '48'],
        correctOptionIndex: 1,
        explanation: 'The differences are 4, 6, 8, 10... so the next difference is 12. 30 + 12 = 42.'
      },
      {
        questionText: 'If A is the brother of B; B is the sister of C; and C is the father of D, how D is related to A?',
        options: ['Brother', 'Sister', 'Nephew', 'Cannot be determined'],
        correctOptionIndex: 3,
        explanation: "D's gender is not mentioned, so D could be a nephew or niece."
      }
    ];
  }
};

interface AptitudePracticeProps {
  onNavigate: (screen: string) => void;
  onBack: () => void;
}

const iconMap: any = {
  PieChart: PieChart,
  Brain: Brain,
  MessageSquare: MessageSquare,
};

export function AptitudePractice({ onNavigate, onBack }: AptitudePracticeProps) {
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  // Quiz Mode State
  const [userAnswers, setUserAnswers] = useState<{[key: number]: number}>({}); // qIndex -> optionIndex
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);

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

  if (selectedCategory) {
      if (isQuizSubmitted) {
          // Results View
          const score = calculateScore();
          const percentage = Math.round((score / questions.length) * 100);

          return (
             <div className="min-h-screen bg-[#0d1117]">
                <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
                         <Button variant="ghost" size="icon" onClick={() => setSelectedCategory(null)}>
                            <ArrowLeft className="size-5 text-gray-300" />
                        </Button>
                        <h1 className="text-white text-lg font-semibold">{selectedCategory.title} - Results</h1>
                    </div>
                </header>
                <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
                    <Card className="bg-[#161b22] border-[#30363d] p-8 text-center">
                        <h2 className="text-2xl text-white font-bold mb-2">Quiz Completed!</h2>
                        <div className="text-6xl font-bold text-[#2EC866] mb-4">{percentage}%</div>
                        <p className="text-gray-400">You scored {score} out of {questions.length}</p>
                        <Button className="mt-6 bg-[#2EC866] text-black hover:bg-[#26a356]" onClick={() => setSelectedCategory(null)}>
                            Back to Categories
                        </Button>
                    </Card>

                    <div className="space-y-4">
                        <h3 className="text-white text-lg font-semibold">Review Answers</h3>
                        {questions.map((q, idx) => {
                            const userAnswer = userAnswers[idx];
                            const correctIndex = q.correctOptionIndex ?? q.correctAnswer;
                            const isCorrect = userAnswer === correctIndex;

                            return (
                                <Card key={idx} className={`bg-[#161b22] border p-6 ${isCorrect ? 'border-[#2EC866]/30' : 'border-red-500/30'}`}>
                                    <h4 className="text-white font-medium mb-4">
                                        <span className="text-gray-500 mr-2">{idx + 1}.</span>
                                        {q.questionText || q.question}
                                    </h4>
                                    <div className="space-y-2">
                                        {q.options?.map((opt: string, optIdx: number) => {
                                            let style = "bg-[#0d1117] border-transparent text-gray-400";
                                            // Highlight logic
                                            if (optIdx === correctIndex) style = "bg-[#2EC866]/20 border-[#2EC866] text-white";
                                            else if (optIdx === userAnswer && !isCorrect) style = "bg-red-500/20 border-red-500 text-white";
                                            else if (optIdx === userAnswer && isCorrect) style = "bg-[#2EC866]/20 border-[#2EC866] text-white";
                                            
                                            return (
                                                <div key={optIdx} className={`p-3 rounded border ${style} flex justify-between`}>
                                                    <span>{opt}</span>
                                                    {optIdx === correctIndex && <span className="text-[#2EC866] text-xs font-bold">CORRECT</span>}
                                                    {optIdx === userAnswer && !isCorrect && <span className="text-red-500 text-xs font-bold">YOUR ANSWER</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-[#30363d]">
                                        <p className="text-sm text-gray-400"><span className="text-[#2EC866]">Explanation:</span> {q.explanation}</p>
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
      
      return (
        <div className="min-h-screen bg-[#0d1117]">
            <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedCategory(null)}
                            className="text-gray-300 hover:text-white"
                        >
                            <ArrowLeft className="size-5" />
                        </Button>
                        <div>
                            <h1 className="text-white text-lg font-semibold">{selectedCategory.title}</h1>
                            <p className="text-gray-400 text-sm">Question {currentQuestionIndex + 1} of {questions.length}</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-4 py-8">
                {questions.length === 0 ? (
                    <div className="text-center text-gray-400 py-12">
                        <p>No questions available in this category yet.</p>
                        <Button variant="outline" className="mt-4" onClick={() => setSelectedCategory(null)}>Go Back</Button>
                    </div>
                ) : (
                    currentQuestion && (
                        <div className="space-y-6">
                            <Card className="bg-[#161b22] border-[#30363d] p-6">
                                <h2 className="text-white text-xl font-medium mb-6">
                                    {currentQuestion.questionText || currentQuestion.question}
                                </h2>

                                <div className="space-y-3">
                                    {currentQuestion.options?.map((option: string, idx: number) => {
                                        const isSelected = userAnswers[currentQuestionIndex] === idx;
                                        return (
                                            <div 
                                                key={idx}
                                                onClick={() => handleOptionSelect(idx)}
                                                className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                                                    isSelected 
                                                        ? 'bg-[#2EC866]/20 border-[#2EC866] text-white'
                                                        : 'bg-[#0d1117] border-[#30363d] text-gray-300 hover:border-[#2EC866]/50'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`size-6 rounded-full border flex items-center justify-center text-sm
                                                        ${isSelected ? 'border-[#2EC866] text-[#2EC866]' : 'border-gray-600 text-gray-400'}
                                                    `}>
                                                        {String.fromCharCode(65 + idx)}
                                                    </div>
                                                    <p>{option}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </Card>

                            <div className="flex justify-between items-center pt-4">
                                <Button 
                                    variant="ghost"
                                    disabled={currentQuestionIndex === 0}
                                    onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                                >
                                    Previous
                                </Button>

                                {currentQuestionIndex === questions.length - 1 ? (
                                     <Button 
                                        className="bg-[#2EC866] text-black hover:bg-[#26a356]"
                                        onClick={() => {
                                            if (confirm("Submit quiz?")) {
                                                setIsQuizSubmitted(true);
                                            }
                                        }}
                                        // Removed disable logic so user can submit even if last answer is empty
                                        // disabled={userAnswers[currentQuestionIndex] === undefined} 
                                    >
                                        Submit Quiz
                                    </Button>
                                ) : (
                                    <Button 
                                        className="bg-[#2EC866] text-black hover:bg-[#26a356]"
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
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-black hover:text-black"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <div className="flex items-center gap-2">
              <BookOpen className="size-6 text-[#2EC866]" />
              <h1 className="text-white">Aptitude Practice</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <p className="text-gray-300 mb-2">Master all aptitude sections for placement tests</p>
          <div className="flex gap-4">
            <Badge className="bg-[#2EC866] text-black">{categories.reduce((acc, c) => acc + (c.questions || 0), 0)}+ Questions</Badge>
            <Badge variant="outline" className="border-[#30363d] text-gray-300">{categories.length} Topics</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((category) => {
            const Icon = getIcon(category.iconName || 'PieChart');
            return (
            <Card
              key={category._id || category.id}
              className="bg-[#161b22] border-[#30363d] p-6 hover:border-[#2EC866] transition-colors cursor-pointer"
              onClick={() => handleSelectCategory(category)}
            >
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${category.bgColor || 'bg-gray-800'}`}>
                  <Icon className={`size-8 ${category.color || 'text-[#2EC866]'}`} />
                </div>
                <div className="flex-1">
                  <h2 className="text-white mb-2">{category.title}</h2>
                  <p className="text-gray-400 text-sm mb-4">{category.description}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-400">Practice</span>
                    <span className="text-gray-600">•</span>
                    <span className="text-[#2EC866]">{category.questions || 0} Questions</span>
                  </div>
                </div>
              </div>
            </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
