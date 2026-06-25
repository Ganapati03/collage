"use client";

import { AlumniProfileSection } from "@/features/profile/components/AlumniProfileSection";
import { useRouter } from "next/navigation";

export default function AlumniSettingsPage() {
  const router = useRouter();

  const handleBack = () => {
    router.push('/dashboard/alumni');
  };

  return <AlumniProfileSection onBack={handleBack} />;
}
