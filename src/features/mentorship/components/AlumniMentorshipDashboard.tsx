"use client";

import { useState, useEffect } from 'react';
import { Check, X, Calendar as CalendarIcon, Clock, MessageSquare, Video, CheckCircle2, ChevronRight, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export function AlumniMentorshipDashboard() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await fetch('/api/mentorship/requests');
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (error) {
      console.error('Failed to fetch requests', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleAccept = async (id: string) => {
    try {
      const res = await fetch(`/api/mentorship/requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            status: 'accepted',
            meetingDate: new Date(Date.now() + 86400000 * 2).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), // mock date 2 days from now
            meetingTime: '5:00 PM - 5:30 PM',
            meetingLink: 'https://meet.google.com/abc-defg-hij'
        })
      });
      if (res.ok) {
        alert("Request Accepted! An email will be sent to the student to schedule the time.");
        fetchRequests(); // refresh
      }
    } catch (error) {
       console.error(error);
       alert('Error accepting request');
    }
  };

  const handleDecline = async (id: string) => {
    try {
      const res = await fetch(`/api/mentorship/requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'declined' })
      });
      if (res.ok) {
        fetchRequests(); // refresh
      }
    } catch (error) {
       console.error(error);
       alert('Error declining request');
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const upcomingSessions = requests.filter(r => r.status === 'accepted');

  if (loading) {
    return (
        <div className="flex items-center justify-center py-40">
            <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
        </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-zinc-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Mentorship Requests</h1>
          <p className="text-zinc-500 mt-2 text-lg">Manage incoming session requests from students and view your upcoming meetings.</p>
        </div>
        <div className="flex gap-4">
            <div className="bg-rose-50 text-rose-700 px-4 py-2 rounded-xl font-bold flex flex-col items-center justify-center">
                <span className="text-2xl leading-none">{pendingRequests.length}</span>
                <span className="text-[10px] uppercase tracking-wider mt-1">Pending</span>
            </div>
            <div className="bg-zinc-50 text-zinc-700 border border-zinc-200 px-4 py-2 rounded-xl font-bold flex flex-col items-center justify-center">
                <span className="text-2xl leading-none">{upcomingSessions.length}</span>
                <span className="text-[10px] uppercase tracking-wider mt-1">Upcoming</span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Column: Pending Requests */}
        <div className="xl:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
            Pending Requests
            {pendingRequests.length > 0 && (
                <Badge className="bg-rose-500 hover:bg-rose-600 text-white border-none">{pendingRequests.length}</Badge>
            )}
          </h2>

          {pendingRequests.length > 0 ? (
            <div className="space-y-4">
              {pendingRequests.map(request => (
                <Card key={request.id} className="bg-white border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <Avatar className="w-12 h-12 border border-zinc-100 shadow-sm">
                                <AvatarImage src={request.student.image} />
                                <AvatarFallback className="bg-blue-50 text-blue-700 font-bold">{request.student.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <h3 className="text-lg font-bold text-zinc-900">{request.student.name}</h3>
                                <p className="text-sm font-medium text-zinc-500">{request.student.department} &bull; {request.student.year}</p>
                            </div>
                        </div>
                        <span className="text-xs font-medium text-zinc-400 whitespace-nowrap">
                            {new Date(request.requestedDate).toLocaleDateString()}
                        </span>
                    </div>

                    <div className="mt-6 pl-16">
                        <Badge variant="secondary" className="bg-zinc-100 text-zinc-700 hover:bg-zinc-100 font-semibold mb-3 border-none flex w-fit items-center gap-1.5">
                            {request.topic === 'Resume Review' ? <FileText className="w-3 h-3" /> : <MessageSquare className="w-3 h-3" />}
                            {request.topic}
                        </Badge>
                        <div className="bg-zinc-50 border border-zinc-100 p-4 rounded-xl relative">
                            <div className="absolute -left-2 top-4 w-4 h-4 bg-zinc-50 border-l border-t border-zinc-100 rotate-[-45deg]"></div>
                            <p className="text-zinc-700 text-sm italic leading-relaxed relative z-10">"{request.message}"</p>
                        </div>
                    </div>
                  </div>
                  <div className="bg-zinc-50/50 border-t border-zinc-100 p-4 flex justify-end gap-3">
                    <Button variant="outline" onClick={() => handleDecline(request.id)} className="border-zinc-200 text-zinc-600 hover:bg-zinc-100 font-bold rounded-xl px-6">
                        Decline
                    </Button>
                    <Button onClick={() => handleAccept(request.id)} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl px-6 shadow-sm">
                        Accept Request
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-zinc-200 border-dashed rounded-3xl p-12 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8 text-zinc-300" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900">You're all caught up!</h3>
              <p className="text-zinc-500 mt-1 max-w-sm">You have no pending mentorship requests from students at this time.</p>
            </div>
          )}
        </div>

        {/* Right Column: Upcoming Sessions */}
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-zinc-900">Upcoming Sessions</h2>
                <button className="text-sm font-bold text-rose-600 hover:text-rose-700 transition-colors">View All</button>
            </div>

            {upcomingSessions.length > 0 ? (
                <div className="space-y-4">
                    {upcomingSessions.map(session => (
                        <Card key={session.id} className="bg-white border-zinc-200 rounded-2xl shadow-sm hover:border-rose-200 transition-colors">
                            <CardContent className="p-5">
                                <div className="flex items-center gap-3 mb-4">
                                    <Avatar className="w-10 h-10 border border-zinc-100 shadow-sm">
                                        <AvatarImage src={session.student.image} />
                                        <AvatarFallback className="bg-blue-50 text-blue-700 font-bold">{session.student.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h4 className="font-bold text-zinc-900">{session.student.name}</h4>
                                        <Badge variant="outline" className="text-[10px] py-0 border-zinc-200 text-zinc-500 mt-0.5">{session.topic}</Badge>
                                    </div>
                                </div>

                                <div className="space-y-2.5 bg-zinc-50 p-3 rounded-xl border border-zinc-100 mb-4">
                                    <div className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                                        <CalendarIcon className="w-4 h-4 text-zinc-400" />
                                        {session.meetingDate}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm font-medium text-zinc-700">
                                        <Clock className="w-4 h-4 text-zinc-400" />
                                        {session.meetingTime}
                                    </div>
                                </div>

                                <a href={session.meetingLink} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold py-2.5 rounded-xl transition-colors text-sm border border-blue-100">
                                    <Video className="w-4 h-4" /> Join Meeting
                                </a>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="bg-zinc-50 border-zinc-200 rounded-2xl shadow-sm">
                    <CardContent className="p-6 text-center">
                        <CalendarIcon className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
                        <p className="text-zinc-500 font-medium text-sm">No upcoming sessions scheduled.</p>
                    </CardContent>
                </Card>
            )}
        </div>

      </div>
    </div>
  );
}
