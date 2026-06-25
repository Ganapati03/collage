import { useState, useEffect } from 'react';
import { ArrowLeft, Video, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Mock api for UI
const api = {
  get: async (url: string) => {
    return { data: [
      {
        _id: '1',
        title: 'Frontend Developer Mock Interview',
        description: 'Practice React, JavaScript, and CSS fundamentals with our AI interviewer.',
        domains: ['Frontend', 'React', 'JavaScript'],
        duration: 30,
        questionsCount: 10
      },
      {
        _id: '2',
        title: 'Backend Node.js Interview',
        description: 'Test your knowledge on Node.js, Express, databases, and system design.',
        domains: ['Backend', 'Node.js', 'System Design'],
        duration: 45,
        questionsCount: 15
      }
    ] };
  }
};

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
        const { data } = await api.get('/mock-interviews/student/list');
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
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      <header className="bg-[#161b22] border-b border-[#30363d] p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack} className="text-black hover:text-black">
              <ArrowLeft className="size-5" />
            </Button>
            <div>
                <h1 className="text-white text-xl font-semibold">AI Mock Interviews</h1>
                <p className="text-gray-400 text-sm">Practice technical and HR interviews with AI</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6">
          {loading ? (
              <div className="text-white">Loading available interviews...</div>
          ) : interviews.length === 0 ? (
              <div className="text-center py-12">
                  <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-8 inline-block">
                      <Video className="size-12 text-gray-600 mx-auto mb-4" />
                      <h3 className="text-white text-lg font-medium mb-2">No Interviews Available</h3>
                      <p className="text-gray-400">Your college admin hasn't published any mock interviews for you yet.</p>
                  </div>
              </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {interviews.map((interview) => (
                      <Card key={interview._id} className="bg-[#161b22] border-[#30363d] p-6 flex flex-col">
                          <div className="flex justify-between items-start mb-4">
                              <Badge variant="outline" className="text-[#2EC866] border-[#2EC866]">
                                  {interview.domains.slice(0, 2).join(', ')}
                              </Badge>
                          </div>
                          <h3 className="text-white font-bold text-lg mb-2">{interview.title}</h3>
                          <p className="text-gray-400 text-sm mb-6 line-clamp-2">{interview.description || "No description provided."}</p>
                          
                          <div className="mt-auto space-y-4">
                              <div className="flex items-center justify-between text-sm text-gray-400">
                                  <div className="flex items-center gap-2">
                                      <Clock className="size-4" />
                                      {interview.duration} mins
                                  </div>
                                  <div className="flex items-center gap-1">
                                      {interview.questionsCount || 10} Questions
                                  </div>
                              </div>
                              <Button 
                                className="w-full bg-[#2EC866] text-black hover:bg-[#26a356]"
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
