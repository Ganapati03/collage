import { ArrowLeft, TrendingUp, Target, Award, Calendar, Loader2 } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState, useEffect } from 'react';

// Mock API for rendering the UI
const mockAnalyticsData = {
  weeklyTrend: [
    { week: 'W1', score: 45 },
    { week: 'W2', score: 52 },
    { week: 'W3', score: 58 },
    { week: 'W4', score: 65 },
    { week: 'W5', score: 72 },
    { week: 'W6', score: 87 }
  ],
  monthlyProgress: [
    { month: 'Jan', tests: 4, avg: 60 },
    { month: 'Feb', tests: 6, avg: 65 },
    { month: 'Mar', tests: 5, avg: 72 },
    { month: 'Apr', tests: 8, avg: 87 }
  ],
  skillBreakdown: [
    { skill: 'Data Structures', level: 85, color: 'bg-blue-500' },
    { skill: 'Algorithms', level: 75, color: 'bg-indigo-500' },
    { skill: 'System Design', level: 60, color: 'bg-purple-500' },
    { skill: 'Communication', level: 90, color: 'bg-pink-500' }
  ],
  prs: 87,
  detailedStats: { dsa: 85, aptitude: 90, resume: 80, communication: 93 },
  keyMetrics: { testsTaken: 23, avgScore: 82, bestRank: 'Top 5%', streak: '12 days' }
};

const api = {
  get: async () => {
    return { data: mockAnalyticsData };
  }
};

interface PerformanceAnalyticsProps {
  onBack?: () => void;
}

export function PerformanceAnalytics({ onBack }: PerformanceAnalyticsProps) {
  const [weeklyData, setWeeklyData] = useState<{week: string, score: number}[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthlyProgress, setMonthlyProgress] = useState<any[]>([]);
  const [skillBreakdown, setSkillBreakdown] = useState<any[]>([]);
  const [prsData, setPrsData] = useState<any>({ score: 0, stats: { dsa: 0, aptitude: 0, resume: 0, communication: 0 } });
  const [metrics, setMetrics] = useState<any>({ testsTaken: 0, avgScore: 0, bestRank: 'NA', streak: '0 days' });

  useEffect(() => {
    const fetchPerformance = async () => {
        try {
            const { data } = await api.get();
            if (data.weeklyTrend) setWeeklyData(data.weeklyTrend);
            if (data.monthlyProgress) setMonthlyProgress(data.monthlyProgress);
            if (data.skillBreakdown) setSkillBreakdown(data.skillBreakdown);
            
            setPrsData({
                score: data.prs || 0,
                stats: data.detailedStats || { dsa: 0, aptitude: 0, resume: 0, communication: 0 }
            });
            
            if (data.keyMetrics) setMetrics(data.keyMetrics);
        } catch (error) {
            console.error("Failed to fetch performance data", error);
        } finally {
            setLoading(false);
        }
    };
    fetchPerformance();
  }, []);

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4">
          {onBack && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          )}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900">Performance Analytics</h1>
              <p className="text-sm text-zinc-500">Track your 360° placement readiness</p>
            </div>
          </div>
        </div>
      </Card>

      <main className="w-full space-y-6">
        {/* Placement Readiness Score (PRS) */}
        <Card className="bg-gradient-to-br from-white to-rose-50/30 border-zinc-200 p-8 rounded-2xl shadow-sm relative overflow-hidden">
          <div className="absolute -top-10 -right-10 p-4 opacity-[0.03] pointer-events-none">
            <Target className="w-96 h-96 text-rose-500" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Badge className="bg-rose-500 text-white hover:bg-rose-600 border-none">New</Badge>
                <h2 className="text-zinc-900 text-2xl font-bold">Placement Readiness Score (PRS)</h2>
              </div>
              <p className="text-zinc-500 mb-8 max-w-xl leading-relaxed">
                Your 360° evaluation based on DSA, Aptitude, Resume strength, and Mock Interviews. 
                Colleges use this score to track your placement journey.
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
                  <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1">DSA</p>
                  <p className="text-emerald-500 font-bold text-xl">{prsData.stats.dsa}/100</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
                  <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1">Aptitude</p>
                  <p className="text-blue-500 font-bold text-xl">{prsData.stats.aptitude}/100</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
                  <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1">Resume</p>
                  <p className="text-purple-500 font-bold text-xl">{prsData.stats.resume}/100</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
                  <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1">Communication</p>
                  <p className="text-amber-500 font-bold text-xl">{prsData.stats.communication}/100</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <div className="relative w-48 h-48 drop-shadow-sm">
                <svg className="w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 36 36">
                  <path
                    className="text-zinc-100"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <path
                    className="text-rose-500 transition-all duration-1000 ease-out"
                    strokeDasharray={`${prsData.score}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black text-zinc-900">{prsData.score}</span>
                  <span className="text-xs font-bold text-zinc-400 mt-1 uppercase tracking-widest">Out of 100</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border-zinc-200 p-5 rounded-2xl shadow-sm hover:border-rose-300 hover:shadow-md transition-all group cursor-default">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-zinc-500 text-sm font-semibold">Tests Taken</p>
                <p className="text-zinc-900 text-2xl font-bold mt-1">{metrics.testsTaken}</p>
              </div>
              <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Target className="w-6 h-6 text-rose-500" />
              </div>
            </div>
          </Card>
          <Card className="bg-white border-zinc-200 p-5 rounded-2xl shadow-sm hover:border-emerald-300 hover:shadow-md transition-all group cursor-default">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-zinc-500 text-sm font-semibold">Average Score</p>
                <p className="text-zinc-900 text-2xl font-bold mt-1">{metrics.avgScore}%</p>
              </div>
              <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
          </Card>
          <Card className="bg-white border-zinc-200 p-5 rounded-2xl shadow-sm hover:border-amber-300 hover:shadow-md transition-all group cursor-default">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-zinc-500 text-sm font-semibold">Best Rank</p>
                <p className="text-zinc-900 text-2xl font-bold mt-1">{metrics.bestRank}</p>
              </div>
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Award className="w-6 h-6 text-amber-500" />
              </div>
            </div>
          </Card>
          <Card className="bg-white border-zinc-200 p-5 rounded-2xl shadow-sm hover:border-blue-300 hover:shadow-md transition-all group cursor-default">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-zinc-500 text-sm font-semibold">Study Streak</p>
                <p className="text-zinc-900 text-2xl font-bold mt-1">{metrics.streak}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </Card>
        </div>

        <Tabs defaultValue="progress" className="space-y-6">
          <TabsList className="bg-zinc-100/50 border border-zinc-200 p-1 rounded-xl">
            <TabsTrigger value="progress" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-rose-600 data-[state=active]:shadow-sm px-6 py-2 font-semibold">
              Progress Timeline
            </TabsTrigger>
            <TabsTrigger value="strengths" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-rose-600 data-[state=active]:shadow-sm px-6 py-2 font-semibold">
              Strengths & Weaknesses
            </TabsTrigger>
            <TabsTrigger value="comparison" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-rose-600 data-[state=active]:shadow-sm px-6 py-2 font-semibold">
              Peer Comparison
            </TabsTrigger>
          </TabsList>

          <TabsContent value="progress" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Weekly Improvement */}
              <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
                <h2 className="text-zinc-900 font-bold text-lg mb-6">Weekly Improvement Trend</h2>
                <div className="h-64 w-full">
                  {weeklyData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={weeklyData} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="week" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                          <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
                          <Tooltip 
                              contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e4e4e7', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                              itemStyle={{ color: '#f43f5e', fontWeight: 'bold' }}
                          />
                          <Area type="monotone" dataKey="score" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                        </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center w-full h-full text-zinc-400 font-medium">
                        {loading ? <Loader2 className="w-6 h-6 animate-spin text-rose-500" /> : 'No performance data unavailable'}
                    </div>
                  )}
                </div>
                <div className="mt-6 flex items-center justify-between bg-zinc-50 border border-zinc-100 rounded-xl p-4">
                  <span className="text-zinc-600 font-medium">Overall improvement</span>
                  <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-none px-3 py-1 font-bold text-sm">
                      {weeklyData.length > 0 ? `+${(weeklyData[weeklyData.length - 1].score - weeklyData[0].score).toFixed(0)}%` : '0%'}
                  </Badge>
                </div>
              </Card>

              {/* Monthly Activity */}
              <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
                <h2 className="text-zinc-900 font-bold text-lg mb-6">Monthly Activity & Average Score</h2>
                <div className="space-y-6">
                  {monthlyProgress.length > 0 ? monthlyProgress.map((month) => (
                    <div key={month.month}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <span className="text-zinc-900 font-bold w-10">{month.month}</span>
                          <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 border-none font-medium">
                            {month.tests} tests
                          </Badge>
                        </div>
                        <span className="text-emerald-600 font-bold">{month.avg}%</span>
                      </div>
                      <div className="h-3 bg-zinc-100 rounded-full overflow-hidden shadow-inner">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${month.avg}%` }}
                        />
                      </div>
                    </div>
                  )) : (
                      <div className="text-zinc-400 text-center py-4 font-medium">No monthly activity yet.</div>
                  )}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="strengths" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Skill Breakdown */}
              <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm lg:col-span-2">
                <h2 className="text-zinc-900 font-bold text-lg mb-6">Skill Level Breakdown</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                  {skillBreakdown.map((skill) => (
                    <div key={skill.skill}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-zinc-700 font-semibold">{skill.skill}</span>
                        <span className="text-zinc-900 font-bold">{skill.level}%</span>
                      </div>
                      <div className="h-3 bg-zinc-100 rounded-full overflow-hidden shadow-inner">
                        <div
                          className={`h-full ${skill.color} rounded-full transition-all duration-1000 ease-out`}
                          style={{ width: `${skill.level}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Strengths & Weaknesses Grid */}
              <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                     <TrendingUp className="w-5 h-5 text-emerald-500" />
                  </div>
                  <h2 className="text-zinc-900 font-bold text-lg">Top Strengths</h2>
                </div>
                <div className="space-y-3">
                  {['Problem Solving', 'Data Structures', 'Arrays & Strings'].map((strength, index) => (
                    <div key={index} className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-emerald-900 font-medium">{strength}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center">
                     <Target className="w-5 h-5 text-rose-500" />
                  </div>
                  <h2 className="text-zinc-900 font-bold text-lg">Areas to Improve</h2>
                </div>
                <div className="space-y-3">
                  {['Code Optimization', 'Time Management', 'Graph Algorithms'].map((weakness, index) => (
                    <div key={index} className="bg-rose-50/50 border border-rose-100 rounded-xl p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-rose-500" />
                        <span className="text-rose-900 font-medium">{weakness}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="comparison" className="space-y-6 mt-6">
            <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
              <h2 className="text-zinc-900 font-bold text-lg mb-6">Department Comparison</h2>
              <div className="h-80 w-full max-w-3xl mx-auto">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        layout="vertical"
                        data={[
                            { name: 'College Avg', score: 68, fill: '#e4e4e7' },
                            { name: 'Dept Avg', score: 74, fill: '#3b82f6' },
                            { name: 'You', score: 87, fill: '#10b981' },
                        ]}
                        margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis dataKey="name" type="category" stroke="#71717a" fontSize={12} fontWeight="bold" tickLine={false} axisLine={false} />
                        <Tooltip 
                            cursor={{fill: 'rgba(0,0,0,0.02)'}}
                            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e4e4e7', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            itemStyle={{ fontWeight: 'bold' }}
                        />
                         <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-5 mt-8 max-w-3xl mx-auto text-center">
                <p className="text-emerald-800 font-semibold text-lg">
                  🎉 You are performing 13% better than the department average!
                </p>
                <p className="text-emerald-600 text-sm mt-1">Keep up the good work and maintain your streak.</p>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
