import { Card } from "@/components/ui/card";
import { PenTool, Briefcase } from "lucide-react";
import { PostJobForm, PostBlogForm } from "@/features/dashboard";
import { cookies } from "next/headers";
import { decrypt } from "@/lib/auth";
import connectDB from "@/lib/db";
import User from "@/models/User";

export default async function AlumniDashboardPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  let userName = "Alumni";

  if (sessionCookie) {
      const payload = await decrypt(sessionCookie);
      if (payload?.userId) {
          await connectDB();
          const user = await User.findById(payload.userId);
          if (user) {
              userName = user.name.split(' ')[0]; // Use first name
          }
      }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Welcome Banner */}
      <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Welcome back, {userName}! 👋</h1>
          <p className="text-zinc-500 mt-2">Thank you for contributing to the Atria Placement Community.</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Post a Blog Card */}
        <Card className="p-6 rounded-2xl border-zinc-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
            <PenTool className="w-32 h-32 text-zinc-900" />
          </div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-zinc-900">Share Your Experience</h3>
            <p className="text-zinc-500 text-sm mt-1 mb-6">Write a blog to guide students through interviews, internships, or technology trends.</p>
            <PostBlogForm />
          </div>
        </Card>

        {/* Post a Job Card */}
        <Card className="p-6 rounded-2xl border-zinc-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
            <Briefcase className="w-32 h-32 text-zinc-900" />
          </div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-zinc-900">Post an Opportunity</h3>
            <p className="text-zinc-500 text-sm mt-1 mb-6">Share job openings, internships, or referral opportunities from your company.</p>
            <PostJobForm />
          </div>
        </Card>

      </div>

    </div>
  );
}
