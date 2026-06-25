"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AptitudePractice } from "@/features/dashboard/student/components/AptitudePractice";

export default function AptitudePage() {
  const router = useRouter();

  // AptitudePractice relies primarily on internal state for drilling into categories, 
  // but if it triggers onNavigate or onBack, we can handle it here.
  const handleNavigate = (screen: string) => {
    // Navigate logic if there are other screens inside aptitude
  };

  return <AptitudePractice onNavigate={handleNavigate} onBack={() => router.push('/dashboard/student')} />;
}
