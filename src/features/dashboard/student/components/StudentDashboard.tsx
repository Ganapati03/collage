"use client";

import { Target, Brain, FileText, TrendingUp, Calendar, Code2, AlertCircle, Trophy, Users, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Mock API for Dashboard
const mockDashboardData = {
    studentStats: [
      { label: 'Tests Taken', value: '24', icon: 'FileText', color: 'text-rose-500', bg: 'bg-rose-50' },
      { label: 'Weak Topics', value: '3', icon: 'AlertCircle', color: 'text-amber-500', bg: 'bg-amber-50' },
      { label: 'Performance', value: '87%', icon: 'TrendingUp', color: 'text-blue-500', bg: 'bg-blue-50' },
      { label: 'Rank', value: '#12', icon: 'Trophy', color: 'text-purple-500', bg: 'bg-purple-50' },
    ],
    weeklyPerformance: [
      { day: 'Mon', score: 60 },
      { day: 'Tue', score: 65 },
      { day: 'Wed', score: 72 },
      { day: 'Thu', score: 80 },
      { day: 'Fri', score: 85 },
      { day: 'Sat', score: 82 },
      { day: 'Sun', score: 90 }
    ],
    upcomingExams: [
      { title: 'Data Structures Mock', date: 'Tomorrow, 10:00 AM', type: 'Technical' },
      { title: 'TCS NQT Pattern Test', date: 'Friday, 2:00 PM', type: 'Aptitude' }
    ],
    aiSuggestions: [
      'Focus on Dynamic Programming to improve your DSA score.',
      'Your logical reasoning speed has improved by 15%. Keep practicing!',
      'Update your resume with the latest React project.'
    ]
};

const api = {
  get: async () => {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 600));
    return { data: mockDashboardData };
  }
};

export function StudentDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  
  const [dashboardData, setDashboardData] = useState({
      stats: [] as any[],
      weeklyPerformance: [] as any[],
      upcomingExams: [] as any[],
      aiSuggestions: [] as string[]
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const { data } = await api.get();
        
        // Map backend icon strings to Lucide components
        const mappedStats = data.studentStats.map((stat: any) => {
            let IconComponent = FileText;
            if (stat.icon === 'AlertCircle') IconComponent = AlertCircle;
            if (stat.icon === 'TrendingUp') IconComponent = TrendingUp;
            if (stat.icon === 'Trophy') IconComponent = Trophy;
            
            return { ...stat, icon: IconComponent };
        });

        setDashboardData({
            stats: mappedStats,
            weeklyPerformance: data.weeklyPerformance,
            upcomingExams: data.upcomingExams,
            aiSuggestions: data.aiSuggestions
        });
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  if (loading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-zinc-500">
          <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
          <p className="font-medium">Loading Dashboard...</p>
        </div>
      );
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Dashboard Overview</h2>
          <p className="text-zinc-500 text-sm mt-1">Here is what's happening with your placement preparation.</p>
        </div>
        <Button onClick={() => router.push('/dashboard/student/performance')} className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl px-6 font-semibold w-full sm:w-auto shadow-sm">
          Full Analytics
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-2">
        {dashboardData.stats.map((stat: any) => (
          <Card key={stat.label} className="bg-white border-zinc-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-default group hover:border-rose-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-zinc-500 text-sm font-semibold">{stat.label}</p>
                <p className="text-zinc-900 text-2xl font-bold mt-1">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* Weekly Performance */}
        <Card className="lg:col-span-2 bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-zinc-900 font-bold text-lg">Weekly Performance</h2>
            <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 hover:bg-zinc-100 border-none font-medium">Last 7 Days</Badge>
          </div>
          <div className="h-[280px] w-full">
            {dashboardData.weeklyPerformance.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={dashboardData.weeklyPerformance.map(d => ({
                            ...d,
                            coding: Math.round(d.score * 0.6),
                            aptitude: Math.round(d.score * 0.4)
                        }))}
                        margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
                        <XAxis dataKey="day" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                        <Tooltip 
                            cursor={{fill: 'rgba(0,0,0,0.02)'}}
                            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e4e4e7', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            itemStyle={{ fontWeight: 'bold' }}
                        />
                        <Bar dataKey="coding" stackId="a" fill="#f43f5e" name="Coding" radius={[0, 0, 6, 6]} barSize={32} />
                        <Bar dataKey="aptitude" stackId="a" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Aptitude" barSize={32} />
                    </BarChart>
                </ResponsiveContainer>
            ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-400 font-medium">
                    No performance data available yet.
                </div>
            )}
          </div>
        </Card>

        {/* AI Mentor Suggestions */}
        <Card className="bg-gradient-to-br from-indigo-50 to-white border-indigo-100 p-6 rounded-2xl shadow-sm flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0 shadow-sm border border-indigo-200">
              <Brain className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-zinc-900 font-bold text-lg">AI Mentor</h2>
              <p className="text-indigo-600 text-xs font-semibold uppercase tracking-wider">Personalized Insights</p>
            </div>
          </div>
          <div className="space-y-4 flex-1">
            {dashboardData.aiSuggestions.map((suggestion, index) => (
              <div key={index} className="bg-white border border-indigo-100/60 shadow-sm rounded-xl p-4 flex gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                <p className="text-zinc-700 text-sm font-medium leading-relaxed">{suggestion}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Upcoming Exams */}
        <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-zinc-900 font-bold text-lg">Upcoming Exams</h2>
            <Button variant="ghost" size="sm" className="text-rose-600 font-semibold hover:text-rose-700 hover:bg-rose-50">View All</Button>
          </div>
          <div className="space-y-4">
            {dashboardData.upcomingExams.map((exam, index) => (
              <div key={index} className="flex items-center justify-between bg-zinc-50 border border-zinc-100 hover:border-zinc-200 transition-colors rounded-xl p-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white border border-zinc-200 shadow-sm rounded-lg flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-rose-500 uppercase tracking-widest">Oct</span>
                    <span className="text-base font-black text-zinc-900 leading-none">24</span>
                  </div>
                  <div>
                    <p className="text-zinc-900 font-bold">{exam.title}</p>
                    <p className="text-zinc-500 text-xs font-medium mt-0.5 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {exam.date}
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="bg-white border border-zinc-200 text-zinc-700 shadow-sm px-3 py-1 font-semibold">{exam.type}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
          <h2 className="text-zinc-900 font-bold text-lg mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Button
              onClick={() => router.push('/dashboard/student/coding')}
              className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100 h-28 flex flex-col gap-3 rounded-2xl shadow-none transition-all hover:-translate-y-1"
            >
              <Code2 className="w-8 h-8" />
              <span className="font-bold">Practice DSA</span>
            </Button>
            <Button
              onClick={() => router.push('/dashboard/student/interviews')}
              className="bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-100 h-28 flex flex-col gap-3 rounded-2xl shadow-none transition-all hover:-translate-y-1"
            >
              <Target className="w-8 h-8" />
              <span className="font-bold">Mock Interviews</span>
            </Button>
            <Button
              onClick={() => router.push('/dashboard/student/resume')}
              className="bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-100 h-28 flex flex-col gap-3 rounded-2xl shadow-none transition-all hover:-translate-y-1"
            >
              <FileText className="w-8 h-8" />
              <span className="font-bold">Resume Scan</span>
            </Button>
            <Button
              onClick={() => router.push('/dashboard/student/leaderboard')}
              className="bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-100 h-28 flex flex-col gap-3 rounded-2xl shadow-none transition-all hover:-translate-y-1"
            >
              <Trophy className="w-8 h-8" />
              <span className="font-bold">Leaderboard</span>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
