import { Card } from "@/components/ui/card";
import { Users, GraduationCap, Building2, TrendingUp, Briefcase, FileText, Code2, Clock } from "lucide-react";
import connectDB from "@/lib/db";
import User from "@/models/User";
import CodingSubmission from "@/models/CodingSubmission";
import Resume from "@/models/Resume";

export const dynamic = 'force-dynamic';

export default async function OfficerDashboardPage() {
  await connectDB();

  // 1. Fetch counts
  const totalStudents = await User.countDocuments({ role: 'student' });
  const totalAlumni = await User.countDocuments({ role: 'alumni' });
  const totalCodingSubmissions = await CodingSubmission.countDocuments();
  const totalResumesScanned = await Resume.countDocuments();

  // 2. Fetch Recent Student Signups (Last 5)
  const recentStudents = await User.find({ role: 'student' })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

  // 3. Fetch Recent Alumni Signups (Last 5)
  const recentAlumni = await User.find({ role: 'alumni' })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Welcome Banner */}
      <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Placement Admin Panel</h1>
          <p className="text-zinc-500 mt-2">Monitor student activity, alumni network, and platform engagements in real-time.</p>
        </div>
      </div>

      {/* Quick Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Students", value: totalStudents.toLocaleString(), icon: Users, color: "text-rose-600", bg: "bg-rose-600/10" },
          { label: "Total Alumni", value: totalAlumni.toLocaleString(), icon: GraduationCap, color: "text-rose-500", bg: "bg-rose-500/10" },
          { label: "Coding Submissions", value: totalCodingSubmissions.toLocaleString(), icon: Code2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { label: "Resumes Scanned", value: totalResumesScanned.toLocaleString(), icon: FileText, color: "text-purple-500", bg: "bg-purple-500/10" },
        ].map((stat, i) => (
          <Card key={i} className="p-6 flex items-center gap-4 rounded-2xl border-zinc-200 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-500">{stat.label}</p>
              <h3 className="text-2xl font-bold text-zinc-900 mt-1">{stat.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      {/* Activity Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Student Activity */}
        <Card className="p-6 rounded-2xl border-zinc-200 shadow-sm min-h-[400px] flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-rose-600" />
              <h3 className="text-lg font-bold text-zinc-900">Recent Student Signups</h3>
            </div>
          </div>
          
          <div className="flex-1 space-y-4">
            {recentStudents.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center bg-zinc-50 rounded-xl border border-zinc-100 h-full">
                <Users className="w-8 h-8 text-zinc-400 mb-2" />
                <p className="text-sm font-medium text-zinc-600">No recent student activity</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentStudents.map((student: any) => (
                  <div key={student._id.toString()} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center justify-center shrink-0 uppercase">
                      {student.name ? student.name[0] : 'S'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{student.name || 'Student'}</p>
                      <p className="text-sm text-slate-500 truncate">{student.email}</p>
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {new Date(student.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Alumni Activity */}
        <Card className="p-6 rounded-2xl border-zinc-200 shadow-sm min-h-[400px] flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-rose-500" />
              <h3 className="text-lg font-bold text-zinc-900">Recent Alumni Signups</h3>
            </div>
          </div>
          
          <div className="flex-1 space-y-4">
            {recentAlumni.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center bg-zinc-50 rounded-xl border border-zinc-100 h-full">
                <GraduationCap className="w-8 h-8 text-zinc-400 mb-2" />
                <p className="text-sm font-medium text-zinc-600">No recent alumni activity</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentAlumni.map((alumni: any) => (
                  <div key={alumni._id.toString()} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 font-bold flex items-center justify-center shrink-0 uppercase">
                      {alumni.name ? alumni.name[0] : 'A'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{alumni.name || 'Alumni'}</p>
                      <p className="text-sm text-slate-500 truncate">{alumni.email}</p>
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {new Date(alumni.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

      </div>

    </div>
  );
}
