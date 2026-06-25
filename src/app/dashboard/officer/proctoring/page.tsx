"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Activity, CheckCircle, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProctoringDashboard() {
  const router = useRouter();
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await fetch('/api/proctoring/admin-sessions');
        if (res.ok) {
          const data = await res.json();
          setSessions(data.sessions);
        }
      } catch (e) {
        console.error('Failed to fetch sessions', e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSessions();
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Proctoring Dashboard</h1>
          <p className="text-muted-foreground mt-2">Monitor active exams and review cheat incidents</p>
        </div>
        <Badge variant="outline" className="px-4 py-2 flex gap-2 text-sm bg-indigo-50 text-indigo-700 border-indigo-200">
          <ShieldAlert size={16} /> Strict AI Proctoring Active
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Sessions</p>
              <h3 className="text-2xl font-bold">{sessions.length}</h3>
            </div>
            <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
              <Activity size={24} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Active Now</p>
              <h3 className="text-2xl font-bold">
                {sessions.filter(s => s.status === 'active').length}
              </h3>
            </div>
            <div className="p-3 bg-green-100 text-green-600 rounded-full">
              <CheckCircle size={24} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Terminated (Violations)</p>
              <h3 className="text-2xl font-bold text-red-600">
                {sessions.filter(s => s.status === 'terminated').length}
              </h3>
            </div>
            <div className="p-3 bg-red-100 text-red-600 rounded-full">
              <AlertTriangle size={24} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Sessions</CardTitle>
          <CardDescription>A list of all monitored exam sessions</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-10">Loading sessions...</div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">No proctoring sessions found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-slate-50">
                  <tr>
                    <th className="px-6 py-3">Student ID</th>
                    <th className="px-6 py-3">Exam Type</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Warnings</th>
                    <th className="px-6 py-3">Started At</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((session) => (
                    <tr key={session._id} className="border-b hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-medium">{session.studentId}</td>
                      <td className="px-6 py-4">{session.examType}</td>
                      <td className="px-6 py-4">
                        <Badge variant={
                          session.status === 'active' ? 'default' : 
                          session.status === 'terminated' ? 'destructive' : 'secondary'
                        }>
                          {session.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`font-medium ${session.warningCount >= 3 ? 'text-red-600' : session.warningCount > 0 ? 'text-amber-600' : 'text-green-600'}`}>
                          {session.warningCount} / 3
                        </span>
                      </td>
                      <td className="px-6 py-4">{new Date(session.createdAt).toLocaleString()}</td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="outline" size="sm" onClick={() => router.push(`/dashboard/officer/proctoring/${session._id}`)}>
                          View Logs
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
