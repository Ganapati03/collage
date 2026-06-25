"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StudentInterviewList } from "@/features/dashboard/student/components/StudentInterviewList";
import { AIMockInterview } from "@/features/dashboard/student/components/AIMockInterview";

export default function InterviewsPage() {
  const router = useRouter();
  const [currentScreen, setCurrentScreen] = useState('list');
  const [interviewData, setInterviewData] = useState<any>(null);

  const handleNavigate = (screen: string, data?: any) => {
    setCurrentScreen(screen);
    if (data) setInterviewData(data);
  };

  const handleBack = () => {
    if (currentScreen === 'list') {
      router.push('/dashboard/student');
    } else {
      setCurrentScreen('list');
      setInterviewData(null);
    }
  };

  return (
    <>
      {currentScreen === 'list' && (
        <StudentInterviewList onNavigate={handleNavigate} onBack={handleBack} />
      )}
      {currentScreen === 'ai-mock-interview' && (
        <AIMockInterview 
          onBack={handleBack} 
          interviewId={interviewData?.interviewId} 
          interviewTitle={interviewData?.interviewTitle} 
        />
      )}
    </>
  );
}
