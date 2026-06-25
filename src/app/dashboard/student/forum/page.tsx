"use client";

import { CommunityForum } from "@/features/community/components/CommunityForum";

export default function ForumPage() {
  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="shrink-0">
        <h1 className="text-3xl font-bold text-zinc-900">Discussion Forum</h1>
        <p className="text-zinc-500 mt-2 text-lg">Ask questions, share interview experiences, and connect with peers and alumni.</p>
      </div>
      <CommunityForum />
    </div>
  );
}
