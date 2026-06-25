"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Briefcase, 
  GraduationCap, 
  FileText, 
  Settings, 
  LogOut,
  PenTool
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard/alumni", icon: LayoutDashboard },
  { label: "My Posts", href: "/dashboard/alumni/posts", icon: PenTool },
  { label: "Mentorship", href: "/dashboard/alumni/mentorship", icon: GraduationCap },
  { label: "Community", href: "/dashboard/alumni/community", icon: FileText },
];

export const AlumniSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/auth/alumni/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col transition-transform hidden md:flex">
      
      {/* Brand */}
      <div className="h-16 flex items-center px-6 border-b border-zinc-800">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">Atria Alumni</span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
        <p className="px-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Main Menu</p>
        {NAV_ITEMS.map((item) => {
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
                "w-5 h-5 mr-3 transition-colors",
                isActive ? "text-rose-500" : "text-zinc-500 group-hover:text-zinc-300"
              )} />
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-zinc-800 space-y-1">
        <Link
          href="/dashboard/alumni/settings"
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
