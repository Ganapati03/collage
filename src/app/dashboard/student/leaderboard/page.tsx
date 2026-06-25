"use client";

import { useRouter } from "next/navigation";
import { Leaderboard } from "@/features/leaderboard/components/Leaderboard";

export default function LeaderboardPage() {
  const router = useRouter();

  const handleBack = () => {
    router.push('/dashboard/student');
  };

  return <Leaderboard onBack={handleBack} />;
}
