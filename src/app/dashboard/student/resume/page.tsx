"use client";

import { useRouter } from "next/navigation";
import { ResumeScanner } from "@/features/dashboard/student/components/ResumeScanner";

export default function ResumeScannerPage() {
  const router = useRouter();

  const handleBack = () => {
    router.push('/dashboard/student');
  };

  return <ResumeScanner onBack={handleBack} />;
}
