"use client";

import { useRouter } from "next/navigation";
import { PerformanceAnalytics } from "@/features/analytics/components/PerformanceAnalytics";

export default function PerformanceAnalyticsPage() {
  const router = useRouter();

  const handleBack = () => {
    router.push('/dashboard/student');
  };

  return <PerformanceAnalytics onBack={handleBack} />;
}
