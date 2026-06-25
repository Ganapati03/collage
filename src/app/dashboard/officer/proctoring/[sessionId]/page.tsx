"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, AlertTriangle, UserX, Users, Mic, EyeOff, LayoutGrid, CheckCircle } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';

export default function SessionDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.sessionId as string;
  
  const [incidents, setIncidents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        const res = await fetch(`/api/proctoring/incident?sessionId=${sessionId}`);
        if (res.ok) {
          const data = await res.json();
          setIncidents(data.incidents);
        }
      } catch (e) {
        console.error('Failed to fetch incidents', e);
      } finally {
        setIsLoading(false);
      }
    };
    if (sessionId) {
      fetchIncidents();
    }
  }, [sessionId]);

  const getIncidentIcon = (type: string) => {
    switch (type) {
      case 'TAB_SWITCH': return <LayoutGrid className="text-amber-500" size={20} />;
      case 'NO_FACE': return <UserX className="text-red-500" size={20} />;
      case 'MULTIPLE_FACES': return <Users className="text-purple-500" size={20} />;
      case 'VOICE_DETECTED': return <Mic className="text-blue-500" size={20} />;
      case 'OFFLINE': return <EyeOff className="text-slate-500" size={20} />;
      default: return <AlertTriangle className="text-gray-500" size={20} />;
    }
  };

  const getIncidentColor = (type: string) => {
    switch (type) {
      case 'TAB_SWITCH': return 'bg-amber-100 text-amber-800';
      case 'NO_FACE': return 'bg-red-100 text-red-800';
      case 'MULTIPLE_FACES': return 'bg-purple-100 text-purple-800';
      case 'VOICE_DETECTED': return 'bg-blue-100 text-blue-800';
      case 'OFFLINE': return 'bg-slate-100 text-slate-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <Button variant="ghost" className="mb-4 -ml-4" onClick={() => router.push('/dashboard/officer/proctoring')}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>
      
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Session Incident Log</h1>
          <p className="text-muted-foreground mt-2">Detailed timeline of proctoring events for session ID: {sessionId}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Event Timeline</CardTitle>
          <CardDescription>All recorded incidents during this exam session.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-10">Loading incident data...</div>
          ) : incidents.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground flex flex-col items-center">
              <CheckCircle size={48} className="text-green-500 mb-4" />
              <p className="text-lg font-medium text-slate-900">No Incidents Recorded</p>
              <p>This exam session was completed without any violations.</p>
            </div>
          ) : (
            <div className="relative border-l border-slate-200 ml-4 space-y-8 py-4">
              {incidents.map((incident) => (
                <div key={incident._id} className="relative pl-8">
                  <div className="absolute -left-3.5 top-1 bg-white p-1 rounded-full border border-slate-200 shadow-sm">
                    {getIncidentIcon(incident.type)}
                  </div>
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <Badge className={getIncidentColor(incident.type)} variant="secondary">
                        {incident.type.replace('_', ' ')}
                      </Badge>
                      <span className="text-xs text-muted-foreground font-medium">
                        {new Date(incident.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{incident.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
