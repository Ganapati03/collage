import { useState, useEffect } from 'react';
import { ArrowLeft, Video, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';



interface StudentInterviewListProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export function StudentInterviewList({ onNavigate, onBack }: StudentInterviewListProps) {
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const res = await fetch('/api/mock-interviews/student/list');
        const data = await res.json();
        setInterviews(data);
      } catch (error) {
        console.error("Failed to fetch interviews", error);
      } finally {
        setLoading(false);
      }
    };
    fetchInterviews();
  }, []);

  const handleStart = (interview: any) => {
      // Navigate to the interview room with interview data
      onNavigate('ai-mock-interview', { interviewId: interview._id, interviewTitle: interview.title });
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4 mb-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center">
              <Video className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900">AI Mock Interviews</h1>
              <p className="text-sm text-zinc-500">Practice technical and HR interviews with AI</p>
            </div>
          </div>
        </div>
      </Card>

      <main className="w-full">
          {loading ? (
              <div className="text-zinc-500 p-8 text-center bg-white border border-zinc-200 rounded-2xl">
                  Loading available interviews...
              </div>
          ) : interviews.length === 0 ? (
              <div className="text-center py-12">
                  <div className="bg-white border border-zinc-200 rounded-2xl p-8 inline-block shadow-sm">
                      <Video className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                      <h3 className="text-zinc-900 text-lg font-bold mb-2">No Interviews Available</h3>
                      <p className="text-zinc-500">Your college admin hasn't published any mock interviews for you yet.</p>
                  </div>
              </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {interviews.map((interview) => (
                      <Card key={interview._id} className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm hover:border-rose-300 hover:shadow-md transition-all flex flex-col group">
                          <div className="flex justify-between items-start mb-4">
                              <div className="flex flex-wrap gap-2">
                                {interview.domains.slice(0, 2).map((domain: string) => (
                                  <Badge key={domain} variant="secondary" className="bg-zinc-100 text-zinc-600 hover:bg-zinc-200 border-none font-medium">
                                      {domain}
                                  </Badge>
                                ))}
                              </div>
                          </div>
                          
                          <h3 className="text-zinc-900 font-bold text-lg mb-2 group-hover:text-rose-600 transition-colors leading-tight">
                            {interview.title}
                          </h3>
                          <p className="text-zinc-500 text-sm mb-6 line-clamp-2 leading-relaxed">
                            {interview.description || "No description provided."}
                          </p>
                          
                          <div className="mt-auto space-y-5">
                              <div className="flex items-center justify-between text-sm text-zinc-500 font-medium bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                                  <div className="flex items-center gap-2">
                                      <Clock className="w-4 h-4 text-zinc-400" />
                                      {interview.duration} mins
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                      <CheckCircle className="w-4 h-4 text-zinc-400" />
                                      {interview.questionsCount || 10} Qs
                                  </div>
                              </div>
                              <Button 
                                className="w-full bg-rose-500 text-white hover:bg-rose-600 shadow-sm shadow-rose-500/20 py-5 rounded-xl font-medium text-base transition-all"
                                onClick={() => handleStart(interview)}
                              >
                                  Start Interview
                              </Button>
                          </div>
                      </Card>
                  ))}
              </div>
          )}
      </main>
    </div>
  );
}
