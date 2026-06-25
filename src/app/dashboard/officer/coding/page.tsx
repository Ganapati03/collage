"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit2, Trash2, Code2, Loader2 } from "lucide-react";

export default function OfficerCodingQuestionsPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await fetch("/api/coding-questions");
      if (res.ok) {
        const data = await res.json();
        setQuestions(data);
      }
    } catch (error) {
      console.error("Failed to fetch questions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this question?")) return;
    
    try {
      const res = await fetch(`/api/coding-questions/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setQuestions(questions.filter((q) => q.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete question:", error);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case "easy":
        return "text-emerald-600 bg-emerald-50 border-emerald-200";
      case "medium":
        return "text-orange-600 bg-orange-50 border-orange-200";
      case "hard":
        return "text-rose-600 bg-rose-50 border-rose-200";
      default:
        return "text-zinc-600 bg-zinc-50 border-zinc-200";
    }
  };

  return (
    <div className="p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Coding Questions</h1>
          <p className="text-zinc-500 mt-1">Manage the library of coding practice questions.</p>
        </div>
        <Button 
          className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/20"
          onClick={() => router.push("/dashboard/officer/coding/create")}
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Question
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      ) : questions.length === 0 ? (
        <Card className="bg-white border-zinc-200 p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-zinc-50 rounded-2xl flex items-center justify-center mb-4 border border-zinc-100">
            <Code2 className="w-8 h-8 text-zinc-400" />
          </div>
          <h3 className="text-xl font-bold text-zinc-900 mb-2">No Questions Found</h3>
          <p className="text-zinc-500 mb-6 max-w-md">There are no coding questions in the database yet. Create your first question to get started.</p>
          <Button 
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
            onClick={() => router.push("/dashboard/officer/coding/create")}
          >
            Create Question
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {questions.map((question) => (
            <Card key={question.id} className="p-6 bg-white border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-bold text-zinc-900 text-lg">{question.title}</h3>
                  <Badge variant="outline" className={getDifficultyColor(question.difficulty)}>
                    {question.difficulty}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {question.topics?.map((topic: string, i: number) => (
                    <Badge key={i} variant="secondary" className="bg-zinc-100 text-zinc-600 hover:bg-zinc-200">
                      {topic}
                    </Badge>
                  ))}
                  <span className="text-sm text-zinc-500 ml-2">Acceptance: {question.acceptance}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                  onClick={() => router.push(`/dashboard/officer/coding/${question.id}/edit`)}
                >
                  <Edit2 className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  onClick={() => handleDelete(question.id)}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
