import { ArrowLeft, Mic, Video, VideoOff, MicOff, Play, Square, AlertCircle, CheckCircle, Brain, Loader2, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useState, useEffect, useRef } from 'react';

// Mock api for UI
const api = {
  post: async (url: string, data?: any) => {
    if (url.includes('/generate-question')) {
      return { data: { question: "Can you tell me about a time you solved a complex technical problem?" } };
    }
    if (url.includes('/submit')) {
      return { data: { success: true } };
    }
    return { data: { _id: 'session-123' } }; // for start session
  }
};

interface AIMockInterviewProps {
  onBack: () => void;
  interviewId?: string;
  interviewTitle?: string;
}

export function AIMockInterview({ onBack, interviewId, interviewTitle }: AIMockInterviewProps) {
  const [isStarted, setIsStarted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentQuestionText, setCurrentQuestionText] = useState("");
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timer, setTimer] = useState(0);
  
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  
  const [processingFeedback, setProcessingFeedback] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [aiFeedback, setAiFeedback] = useState<any>(null);

  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [questionCount, setQuestionCount] = useState(0);

  const recognitionRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Initialize Session
  useEffect(() => {
    const initSession = async () => {
        if (!interviewId) {
            alert("No interview selected.");
            onBack();
            return;
        }

        try {
            // Start Attempt in Backend
            const { data } = await api.post(`/mock-interviews/${interviewId}/start`);
            setAttemptId(data._id);
            setInitializing(false);
        } catch (error) {
            console.error("Failed to start interview session", error);
            alert("Failed to start session. Please try again.");
            onBack();
        }
    };
    initSession();

    // Webcam Access
    startCamera();

    // Cleanup
    return () => {
        stopCamera();
    };
  }, [interviewId]);

  // Proctoring: Tab Switch
  useEffect(() => {
      const handleVisibilityChange = async () => {
          if (document.hidden && attemptId && isStarted) {
               await api.post('/mock-interviews/proctor', {
                   attemptId,
                   action: 'Tab Switch',
                   details: 'User switched tabs or minimized window'
               });
               console.warn("Proctoring Alert: Tab Switch Detected");
          }
      };
      
      document.addEventListener("visibilitychange", handleVisibilityChange);
      return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [attemptId, isStarted]);

  const startCamera = async () => {
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          if (videoRef.current) {
              videoRef.current.srcObject = stream;
          }
      } catch (err) {
          console.error("Camera access denied", err);
          setCameraOn(false);
      }
  };

  const stopCamera = () => {
      if (videoRef.current && videoRef.current.srcObject) {
          const stream = videoRef.current.srcObject as MediaStream;
          stream.getTracks().forEach(track => track.stop());
      }
  };

  // Speech Recognition Setup
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript) {
                setCurrentAnswer(prev => prev + " " + finalTranscript);
            }
        };
        
        recognitionRef.current.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
        };

        recognitionRef.current.onend = () => {
            if (isRecording && micOn) {
                try {
                    recognitionRef.current.start();
                    console.log("Restarting speech recognition...");
                } catch (e) {
                    console.log("Recognition already started");
                }
            }
        };
    }
  }, [isRecording, micOn]);

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
      
      if (recognitionRef.current && micOn) {
          try { recognitionRef.current.start(); } catch(e) {}
      }
    } else {
      setTimer(0);
      if (recognitionRef.current) {
          try { recognitionRef.current.stop(); } catch(e) {}
      }
    }
    return () => clearInterval(interval);
  }, [isRecording, micOn]);


  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartInterview = async () => {
    setIsStarted(true);
    setLoading(true);
    // Generate First Question
    try {
        const { data } = await api.post('/mock-interviews/generate-question', {
            attemptId,
            lastAnswer: null 
        });
        setCurrentQuestionText(data.question);
        setQuestionCount(1);
        setIsRecording(true);
        speak(data.question);
    } catch (error) {
        console.error("Failed to get first question", error);
    } finally {
        setLoading(false);
    }
  };

  const speak = (text: string) => {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
  };

  const handleNext = async () => {
    if (!currentAnswer.trim()) {
        alert("Please answer the question first.");
        return;
    }

    setIsRecording(false);
    setLoading(true);
    
    // Send answer and get next question
    try {
         const { data } = await api.post('/mock-interviews/generate-question', {
            attemptId,
            lastAnswer: currentAnswer
        });
        
        setCurrentAnswer("");
        setCurrentQuestionText(data.question);
        setQuestionCount(prev => prev + 1);
        setIsRecording(true);
        speak(data.question);

    } catch (error) {
        console.error("Failed to generate next question", error);
    } finally {
        setLoading(false);
    }
  };

  const handleFinish = async () => {
    if (window.confirm("Are you sure you want to finish the interview?")) {
        setIsRecording(false);
        stopCamera();
        if (recognitionRef.current) {
            try { recognitionRef.current.stop(); } catch(e) {}
        }
        
        setLoading(true);
        try {
            await api.post('/mock-interviews/' + attemptId + '/submit', { attemptId });
            alert("Interview Submitted! Redirecting to results...");
            onBack();
        } catch (error) {
            console.error("Submission failed", error);
            alert("Failed to submit. Please try again.");
        } finally {
            setLoading(false);
        }
    }
  };

  const handleBack = () => {
      stopCamera();
      if (recognitionRef.current) {
          try { recognitionRef.current.stop(); } catch(e) {}
      }
      onBack();
  };

  if (initializing) {
      return (
           <div className="min-h-screen bg-[#0d1117] flex items-center justify-center">
              <div className="text-center">
                  <Loader2 className="size-10 text-[#2EC866] animate-spin mx-auto mb-4" />
                  <p className="text-gray-400">Connecting to secure interview room...</p>
              </div>
          </div>
      );
  }

  if (showFeedback) {
    return (
      <div className="min-h-screen bg-[#0d1117]">
        <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={onBack} className="text-black hover:text-black">
                <ArrowLeft className="size-5" />
              </Button>
              <h1 className="text-white">Interview Feedback</h1>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-6">
          {processingFeedback ? (
               <div className="text-center py-20">
                  <Loader2 className="size-12 text-[#2EC866] animate-spin mx-auto mb-6" />
                  <h2 className="text-white text-xl font-semibold mb-2">Analyzing your performance...</h2>
                  <p className="text-gray-400">Our AI is reviewing your answers, body language, and technical accuracy.</p>
               </div>
          ) : (
            <Card className="bg-[#161b22] border-[#30363d] p-8 mb-6">
                <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center size-24 rounded-full bg-[#2EC866]/10 border-4 border-[#2EC866] mb-4">
                    <span className="text-3xl font-bold text-[#2EC866]">{aiFeedback?.overallScore || 0}</span>
                </div>
                <h2 className="text-white text-2xl font-bold">
                    {aiFeedback?.overallScore >= 80 ? 'Excellent Performance!' : aiFeedback?.overallScore >= 60 ? 'Good Job!' : 'Needs Improvement'}
                </h2>
                <p className="text-gray-400 mt-2">{aiFeedback?.feedback}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                        <CheckCircle className="size-4 text-[#2EC866]" /> Strengths
                    </h3>
                    <div className="space-y-2">
                        {aiFeedback?.strengths?.map((strength: string, i: number) => (
                             <div key={i} className="bg-[#2EC866]/10 p-3 rounded border border-[#2EC866]/20">
                                <p className="text-sm text-gray-300">{strength}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                         <AlertCircle className="size-4 text-orange-500" /> Areas for Improvement
                    </h3>
                    <div className="space-y-2">
                        {aiFeedback?.weaknesses?.map((weakness: string, i: number) => (
                            <div key={i} className="bg-orange-500/10 p-3 rounded border border-orange-500/20">
                                <p className="text-sm text-gray-300">{weakness}</p>
                            </div>
                        ))}
                    </div>
                </div>
                </div>
                
                <div className="mt-8 flex justify-center gap-4">
                <Button onClick={onBack} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
                    Back to Dashboard
                </Button>
                </div>
            </Card>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      <header className="bg-[#161b22] border-b border-[#30363d] p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between w-full">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack} className="text-black hover:text-black">
              <ArrowLeft className="size-5" />
            </Button>
            <div>
                 <h1 className="text-white font-semibold">{interviewTitle || "Mock Interview"}</h1>
                 <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-xs text-red-400">Proctoring Active</span>
                 </div>
            </div>
          </div>
          {isStarted && (
            <div className="flex items-center gap-2 bg-[#0d1117] px-3 py-1 rounded border border-[#30363d]">
               <span className="text-white font-mono">{formatTime(timer)}</span>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 flex flex-col lg:flex-row gap-6">
        {/* Main Video Area */}
        <div className="flex-1 flex flex-col gap-4">
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden border border-[#30363d] shadow-2xl">
            <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline 
                className={`w-full h-full object-cover ${cameraOn ? 'block' : 'hidden'}`} 
            />
            
            {!cameraOn && (
               <div className="absolute inset-0 flex items-center justify-center bg-[#1a1f2e]">
                   <VideoOff className="size-16 text-gray-600" />
               </div>
            )}
            
            {/* AI Avatar Overlay */}
            <div className="absolute top-4 right-4 w-32 h-32 bg-black/50 backdrop-blur-sm border border-white/10 rounded-lg flex flex-col items-center justify-center">
                 <div className="size-16 bg-gradient-to-br from-[#2EC866] to-emerald-800 rounded-full flex items-center justify-center shadow-lg mb-2">
                    <Brain className="size-8 text-white" />
                 </div>
                 <p className="text-xs text-white font-medium">AI Interviewer</p>
            </div>

            {/* Controls Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent flex justify-center gap-4">
              <Button
                variant="secondary"
                size="icon"
                className={`rounded-full ${!micOn ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
                onClick={() => setMicOn(!micOn)}
              >
                {micOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className={`rounded-full ${!cameraOn ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
                onClick={() => setCameraOn(!cameraOn)}
              >
                {cameraOn ? <Video className="size-5" /> : <VideoOff className="size-5" />}
              </Button>
            </div>
          </div>

          {/* Interaction Area */}
          <Card className="bg-[#161b22] border-[#30363d] p-6 flex-1 flex flex-col">
            {!isStarted ? (
              <div className="text-center py-12 m-auto">
                <Video className="size-16 text-[#2EC866] mx-auto mb-6" />
                <h2 className="text-white text-2xl font-bold mb-4">Ready to begin?</h2>
                <p className="text-gray-400 mb-8 max-w-md mx-auto">
                  The AI will ask you questions based on the job role. Make sure you are in a quiet environment.
                  Your session will be monitored for tab switching.
                </p>
                <Button onClick={handleStartInterview} className="bg-[#2EC866] text-black hover:bg-[#26a356] px-8 py-6 text-lg rounded-full shadow-lg shadow-[#2EC866]/20">
                  Detailed Interview Start
                </Button>
              </div>
            ) : (
              <div className="h-full flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <Badge variant="outline" className="border-[#30363d] text-[#2EC866]">
                      Question {questionCount}
                    </Badge>
                  </div>
                  
                  <div className="min-h-[100px] mb-6">
                      {loading ? (
                          <div className="flex items-center gap-2 text-gray-400">
                              <Loader2 className="size-4 animate-spin" /> Generating question...
                          </div>
                      ) : (
                          <h2 className="text-white text-xl md:text-2xl font-medium leading-relaxed">
                            {currentQuestionText}
                          </h2>
                      )}
                  </div>
                </div>
                
                <div className="flex flex-col gap-4 mt-auto">
                    <div className="bg-[#0d1117] p-4 rounded border border-[#30363d] min-h-[80px] max-h-[150px] overflow-y-auto">
                        <p className="text-sm text-gray-400 italic">
                            {currentAnswer || (isRecording ? "Listening to your answer..." : "Waiting...")}
                        </p>
                    </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                       {isRecording && (
                           <div className="flex items-center gap-2 text-red-400 animate-pulse">
                               <div className="size-2 rounded-full bg-red-400" />
                               <span className="text-xs uppercase font-bold tracking-wider">Recording</span>
                           </div>
                       )}
                    </div>
                    
                    <div className="flex gap-3">
                      <Button variant="ghost" onClick={handleFinish} className="text-black hover:bg-[#2EC866]/10">
                        <Square className="size-4 mr-2" />
                        Finish Now
                      </Button>
                      <Button onClick={handleNext} disabled={loading || !currentAnswer.trim()} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
                        Next Question
                        <Play className="size-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="w-full lg:w-80 space-y-4">
          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Monitor className="size-4 text-blue-400" />
                Live Analysis
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">Audio Level</span>
                  <span className="text-[#2EC866]">Good</span>
                </div>
                <Progress value={currentAnswer ? 70 : 10} className="h-1.5 bg-[#0d1117]" />
              </div>
              <div className="p-3 bg-blue-500/10 rounded border border-blue-500/20 text-xs text-blue-300">
                  <p>Eye contact monitoring is active. Please look at the camera.</p>
              </div>
            </div>
          </Card>

          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <h3 className="text-white font-semibold mb-3">Interview Tips</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex gap-2">
                <CheckCircle className="size-4 text-[#2EC866] flex-shrink-0" />
                Be specific with your examples
              </li>
              <li className="flex gap-2">
                <CheckCircle className="size-4 text-[#2EC866] flex-shrink-0" />
                Speak clearly and pace yourself
              </li>
              <li className="flex gap-2">
                <CheckCircle className="size-4 text-[#2EC866] flex-shrink-0" />
                Use the STAR method for answers
              </li>
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
}
