"use client";

import { CommunityForum } from "@/features/community/components/CommunityForum";

export default function AlumniForumPage() {
  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="shrink-0">
        <h1 className="text-3xl font-bold text-zinc-900">Alumni Community</h1>
        <p className="text-zinc-500 mt-2 text-lg">Share industry insights, post job referrals, and help answer student questions.</p>
      </div>
      <CommunityForum />
    </div>
  );
}
