"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CodingQuestionForm } from "@/features/dashboard/officer/components/CodingQuestionForm";
import { Loader2 } from "lucide-react";

export default function EditCodingQuestionPage() {
  const params = useParams();
  const [initialData, setInitialData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (params.id) {
      fetchQuestion(params.id as string);
    }
  }, [params.id]);

  const fetchQuestion = async (id: string) => {
    try {
      const res = await fetch(`/api/coding-questions/${id}`);
      if (!res.ok) throw new Error("Failed to fetch question");
      const data = await res.json();
      setInitialData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (error || !initialData) {
    return (
      <div className="p-8 text-center text-rose-500">
        <h2 className="text-xl font-bold">Error</h2>
        <p>{error || "Question not found"}</p>
      </div>
    );
  }

  return <CodingQuestionForm isEdit={true} initialData={initialData} />;
}
