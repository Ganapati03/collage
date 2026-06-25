"use client";

import { ProfileSection } from "@/features/profile/components/ProfileSection";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const router = useRouter();

  const handleBack = () => {
    router.push('/dashboard/student');
  };

  return <ProfileSection onBack={handleBack} />;
}
