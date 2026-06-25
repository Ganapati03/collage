import { useState, useEffect } from 'react';
import { ArrowLeft, Trophy, Medal, Award, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';


// Mock API for Leaderboard
const mockLeaderboardData = {
  overall: [
    { rank: 1, name: "Rahul Sharma", branch: "Computer Science", tests: 24, score: 985, avatar: "RS" },
    { rank: 2, name: "Priya Singh", branch: "Information Technology", tests: 22, score: 940, avatar: "PS" },
    { rank: 3, name: "Amit Kumar", branch: "Computer Science", tests: 25, score: 910, avatar: "AK" },
    { rank: 4, name: "Neha Gupta", branch: "Electronics", tests: 20, score: 880, avatar: "NG" },
    { rank: 5, name: "Vikram Rathore", branch: "Information Technology", tests: 21, score: 850, avatar: "VR" }
  ],
  department: [
    { rank: 1, name: "Rahul Sharma", section: "A", tests: 24, score: 985, avatar: "RS" },
    { rank: 2, name: "Amit Kumar", section: "B", tests: 25, score: 910, avatar: "AK" },
    { rank: 3, "name": "Sneha Patel", section: "A", tests: 19, score: 840, avatar: "SP" },
    { rank: 4, "name": "Karan Verma", section: "C", tests: 18, score: 820, avatar: "KV" },
    { rank: 5, "name": "Riya Desai", section: "B", tests: 20, score: 790, avatar: "RD" }
  ]
};

const api = {
  get: async () => {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 800));
    return { data: mockLeaderboardData };
  }
};

interface LeaderboardProps {
  onBack?: () => void;
}

interface LeaderboardEntry {
  rank: number;
  name: string;
  branch?: string;
  section?: string;
  score: number;
  tests: number;
  avatar: string;
}

export function Leaderboard({ onBack }: LeaderboardProps) {
  const [overallLeaderboard, setOverallLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [departmentLeaderboard, setDepartmentLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await api.get();
        setOverallLeaderboard(data.overall);
        setDepartmentLeaderboard(data.department);
      } catch (error) {
        console.error("Failed to fetch leaderboard", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-amber-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-zinc-400" />;
      case 3:
        return <Award className="w-5 h-5 text-orange-500" />;
      default:
        return null;
    }
  };

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-amber-100 border-none text-amber-700';
      case 2:
        return 'bg-zinc-100 border-none text-zinc-600';
      case 3:
        return 'bg-orange-100 border-none text-orange-700';
      default:
        return 'bg-zinc-50 border-zinc-200 text-zinc-500';
    }
  };

  if (loading) {
      return (
        <div className="w-full h-96 flex flex-col items-center justify-center gap-4 text-zinc-500">
          <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
          <p className="font-medium">Loading Leaderboard...</p>
        </div>
      );
  }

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
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900">College Leaderboard</h1>
              <p className="text-sm text-zinc-500">See how you stack up against your peers</p>
            </div>
          </div>
        </div>
      </Card>

      <main className="w-full space-y-6">
        {/* Top 3 Podium */}
        {overallLeaderboard.length >= 3 && (
        <Card className="bg-white border-zinc-200 p-8 rounded-2xl shadow-sm">
          <h2 className="text-zinc-900 font-bold text-xl text-center mb-10">Top Performers</h2>
          <div className="flex items-end justify-center gap-4 max-w-3xl mx-auto px-4">
            {/* 2nd Place */}
            <div className="flex-1 text-center group">
              <div className="bg-gradient-to-b from-zinc-50 to-white border border-zinc-200 rounded-2xl p-6 mb-4 shadow-sm group-hover:-translate-y-2 transition-transform duration-300">
                <div className="w-16 h-16 rounded-full bg-zinc-100 border-4 border-white shadow-md flex items-center justify-center text-zinc-600 font-bold mx-auto mb-4">
                  {overallLeaderboard[1].avatar}
                </div>
                <Medal className="w-8 h-8 text-zinc-400 mx-auto mb-3 drop-shadow-sm" />
                <h3 className="text-zinc-900 font-bold mb-1 truncate">{overallLeaderboard[1].name}</h3>
                <p className="text-zinc-500 text-xs mb-3 truncate">{overallLeaderboard[1].branch || 'N/A'}</p>
                <Badge className="bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border-none px-3 py-1">{overallLeaderboard[1].score} pts</Badge>
              </div>
              <div className="h-28 bg-gradient-to-b from-zinc-100 to-white rounded-t-2xl border-t border-x border-zinc-200 flex items-center justify-center">
                <span className="text-zinc-400 font-black text-2xl">#2</span>
              </div>
            </div>

            {/* 1st Place */}
            <div className="flex-1 text-center group z-10 -mx-2">
              <div className="bg-gradient-to-b from-amber-50 to-white border border-amber-200 rounded-2xl p-8 mb-4 shadow-md group-hover:-translate-y-2 transition-transform duration-300 relative">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                  Champion
                </div>
                <div className="w-20 h-20 rounded-full bg-amber-100 border-4 border-white shadow-lg flex items-center justify-center text-amber-700 font-bold text-xl mx-auto mb-4">
                  {overallLeaderboard[0].avatar}
                </div>
                <Trophy className="w-10 h-10 text-amber-500 mx-auto mb-3 drop-shadow-sm" />
                <h3 className="text-zinc-900 font-bold text-lg mb-1 truncate">{overallLeaderboard[0].name}</h3>
                <p className="text-zinc-500 text-xs mb-4 truncate">{overallLeaderboard[0].branch || 'N/A'}</p>
                <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-200 border-none px-4 py-1.5 text-sm">{overallLeaderboard[0].score} pts</Badge>
              </div>
              <div className="h-40 bg-gradient-to-b from-amber-100/50 to-white rounded-t-2xl border-t border-x border-amber-100 flex items-center justify-center">
                <span className="text-amber-500 font-black text-3xl drop-shadow-sm">#1</span>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="flex-1 text-center group">
              <div className="bg-gradient-to-b from-orange-50 to-white border border-orange-100 rounded-2xl p-6 mb-4 shadow-sm group-hover:-translate-y-2 transition-transform duration-300">
                <div className="w-16 h-16 rounded-full bg-orange-100 border-4 border-white shadow-md flex items-center justify-center text-orange-700 font-bold mx-auto mb-4">
                  {overallLeaderboard[2].avatar}
                </div>
                <Award className="w-8 h-8 text-orange-500 mx-auto mb-3 drop-shadow-sm" />
                <h3 className="text-zinc-900 font-bold mb-1 truncate">{overallLeaderboard[2].name}</h3>
                <p className="text-zinc-500 text-xs mb-3 truncate">{overallLeaderboard[2].branch || 'N/A'}</p>
                <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200 border-none px-3 py-1">{overallLeaderboard[2].score} pts</Badge>
              </div>
              <div className="h-24 bg-gradient-to-b from-orange-50 to-white rounded-t-2xl border-t border-x border-orange-100 flex items-center justify-center">
                <span className="text-orange-400 font-black text-2xl">#3</span>
              </div>
            </div>
          </div>
        </Card>
        )}

        {overallLeaderboard.length < 3 && overallLeaderboard.length > 0 && (
             <div className="text-zinc-500 text-center mb-6 font-medium">Not enough data for podium display.</div>
        )}
        {overallLeaderboard.length === 0 && (
             <div className="text-zinc-500 text-center mb-6 font-medium">No leaderboard data available.</div>
        )}


            <Card className="bg-white border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-zinc-100 bg-zinc-50/30">
                <h2 className="text-zinc-900 font-bold text-lg">Department Rankings</h2>
                <p className="text-zinc-500 text-sm">Top performers in your branch</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-100 bg-zinc-50/50">
                      <th className="text-left text-zinc-500 font-semibold py-4 px-6 uppercase tracking-wider text-xs">Rank</th>
                      <th className="text-left text-zinc-500 font-semibold py-4 px-6 uppercase tracking-wider text-xs">Student</th>
                      <th className="text-left text-zinc-500 font-semibold py-4 px-6 uppercase tracking-wider text-xs">Section</th>
                      <th className="text-left text-zinc-500 font-semibold py-4 px-6 uppercase tracking-wider text-xs">Tests</th>
                      <th className="text-left text-zinc-500 font-semibold py-4 px-6 uppercase tracking-wider text-xs">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departmentLeaderboard.map((student) => {
                      if (!student.section) student.section = 'A'; // Default section if missing
                      return (
                      <tr key={student.rank} className="border-b border-zinc-50 hover:bg-zinc-50/80 transition-colors">
                        <td className="py-4 px-6 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-6 flex justify-center">
                              {getRankIcon(student.rank)}
                            </div>
                            <Badge variant="outline" className={`${getRankBadge(student.rank)} font-bold`}>
                              #{student.rank}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-4 px-6 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-700 font-bold text-xs shrink-0">
                              {student.avatar}
                            </div>
                            <span className="text-zinc-900 font-semibold">{student.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 whitespace-nowrap">
                          <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 hover:bg-zinc-100 border-none font-medium">
                            Section {student.section}
                          </Badge>
                        </td>
                        <td className="py-4 px-6 whitespace-nowrap text-zinc-600 font-medium">{student.tests}</td>
                        <td className="py-4 px-6 whitespace-nowrap">
                          <span className="text-rose-600 font-bold bg-rose-50 px-2 py-1 rounded-md">{student.score}</span>
                        </td>
                      </tr>
                    )})}
                  </tbody>
                </table>
              </div>
            </Card>

      </main>
    </div>
  );
}
