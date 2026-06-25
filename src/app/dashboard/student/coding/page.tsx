"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CodingPractice } from "@/features/dashboard/student/components/CodingPractice";
import { CodeEditor } from "@/features/dashboard/student/components/CodeEditor";

export default function CodingPage() {
  const router = useRouter();
  const [currentScreen, setCurrentScreen] = useState("practice");
  const [selectedProblem, setSelectedProblem] = useState<any>(null);

  const handleNavigate = (screen: string, data?: any) => {
    setCurrentScreen(screen);
    if (data) {
      setSelectedProblem(data);
    }
  };

  const handleBack = () => {
    setCurrentScreen("practice");
    setSelectedProblem(null);
  };

  if (currentScreen === "code-editor" && selectedProblem) {
    return <CodeEditor problem={selectedProblem} onBack={handleBack} />;
  }

  return <CodingPractice onNavigate={handleNavigate} onBack={() => router.push('/dashboard/student')} />;
}
