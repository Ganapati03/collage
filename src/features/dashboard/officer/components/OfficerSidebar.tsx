"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  Briefcase, 
  Settings, 
  LogOut,
  Building2,
  Trophy,
  Code,
  BrainCircuit,
  Bot,
  FileSearch,
  FileText,
  ShieldAlert,
  Video
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_CATEGORIES = [
  {
    title: "Admin Panel",
    items: [
      { label: "Overview", href: "/dashboard/officer", icon: LayoutDashboard },
      { label: "Leaderboard", href: "/dashboard/officer/leaderboard", icon: Trophy },
      { label: "Students", href: "/dashboard/officer/students", icon: Users },
      { label: "Alumni Network", href: "/dashboard/officer/alumni", icon: GraduationCap },
    ]
  },
  {
    title: "Placements",
    items: [
      { label: "Companies", href: "/dashboard/officer/companies", icon: Building2 },
      { label: "Job Postings", href: "/dashboard/officer/jobs", icon: Briefcase },
    ]
  },
  {
    title: "Assessments",
    items: [
      { label: "Manage Exams", href: "/dashboard/officer/assessments", icon: FileText },
      { label: "Proctoring Logs", href: "/dashboard/officer/proctoring", icon: ShieldAlert },
    ]
  },
  {
    title: "Content Management",
    items: [
      { label: "Coding Questions", href: "/dashboard/officer/coding", icon: Code },
      { label: "Aptitude Questions", href: "/dashboard/officer/aptitude", icon: BrainCircuit },
      { label: "AI Interviews", href: "/dashboard/officer/mock-interviews", icon: Video },
    ]
  },
  {
    title: "System Configuration",
    items: [
      { label: "AI Integration", href: "/dashboard/officer/interviews", icon: Bot },
      { label: "Email System", href: "/dashboard/officer/email", icon: Settings },
    ]
  }
];

export const OfficerSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/auth/officer/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col transition-transform hidden md:flex">
      
      {/* Brand */}
      <div className="h-16 flex items-center px-6 border-b border-zinc-800 shrink-0">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">Placement Admin</span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6 sidebar-scroll">
        {NAV_CATEGORIES.map((category, idx) => (
          <div key={idx} className="space-y-1">
            <p className="px-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
              {category.title}
            </p>
            {category.items.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                    isActive 
                      ? "bg-rose-500/10 text-rose-500" 
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                  )}
                >
                  <item.icon className={cn(
                    "w-5 h-5 mr-3 transition-colors shrink-0",
                    isActive ? "text-rose-500" : "text-zinc-500 group-hover:text-zinc-300"
                  )} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-zinc-800 space-y-1">
        <Link
          href="/dashboard/officer/settings"
          className="flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 transition-colors"
        >
          <Settings className="w-5 h-5 mr-3 text-zinc-500" />
          Settings
        </Link>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors group"
        >
          <LogOut className="w-5 h-5 mr-3 text-zinc-500 group-hover:text-rose-500 transition-colors" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
