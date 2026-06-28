"use client";

import { AlumniProfileSection } from "@/features/profile/components/AlumniProfileSection";
import { useRouter } from "next/navigation";

export default function AlumniProfilePage() {
  const router = useRouter();

  const handleBack = () => {
    router.push('/dashboard/alumni');
  };

  return <AlumniProfileSection onBack={handleBack} />;
}
