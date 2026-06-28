"use client";

import { useEffect, useState } from 'react';
import { Bell, Search, Menu, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const AlumniHeader = () => {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            setUser(data.user);
          }
        }
      } catch (error) {
        console.error('Failed to fetch user in header', error);
      }
    };
    fetchUser();
  }, []);

  return (
    <header className="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-6 sticky top-0 z-30">
      
      {/* Mobile Menu & Search */}
      <div className="flex items-center flex-1 gap-4">
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="w-5 h-5 text-zinc-600" />
        </Button>
        
        <div className="relative max-w-md w-full hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <Input 
            placeholder="Search alumni network..." 
            className="pl-10 bg-zinc-50 border-zinc-200 focus-visible:ring-rose-500 rounded-full h-10"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="relative text-zinc-600 hover:text-zinc-900">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
        </Button>
        
        <div className="h-8 w-px bg-zinc-200 mx-2 hidden sm:block" />
        
        <button className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold text-zinc-900 leading-none">{user?.name || "Loading..."}</p>
            {user?.company && (
               <p className="text-xs text-zinc-500 mt-1">{user.company} • Class of '{user.graduationYear?.slice(-2) || 'XX'}</p>
            )}
          </div>
          <div className="w-10 h-10 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center overflow-hidden">
            {user?.image ? (
               <img src={user.image} alt="Profile" className="w-full h-full object-cover" />
            ) : (
               <User className="w-5 h-5 text-zinc-400" />
            )}
          </div>
        </button>
      </div>

    </header>
  );
};
