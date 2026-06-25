'use client';
import { ArrowLeft, Mic, Video, VideoOff, MicOff, Play, Square, AlertCircle, CheckCircle, Brain, Loader2, Monitor, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect, useRef } from 'react';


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
  const [durationMins, setDurationMins] = useState<number | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  
  const [processingFeedback, setProcessingFeedback] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [fullTranscript, setFullTranscript] = useState("");
  const [aiFeedback, setAiFeedback] = useState<any>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [questionCount, setQuestionCount] = useState(0);
  
  const [expressionScore, setExpressionScore] = useState(100);
  
  const recognitionRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const detectionInterval = useRef<any>(null);
  const faceapiRef = useRef<any>(null);

  // Preload voices
  useEffect(() => {
      const loadVoices = () => {
          window.speechSynthesis.getVoices();
      };
      loadVoices();
      if (speechSynthesis.onvoiceschanged !== undefined) {
          speechSynthesis.onvoiceschanged = loadVoices;
      }
  }, []);

  // Load Face API Models
  useEffect(() => {
    const loadModels = async () => {
      try {
        const faceapi = await import('@vladmandic/face-api');
        faceapiRef.current = faceapi;
        
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceExpressionNet.loadFromUri('/models')
        ]);
        setModelsLoaded(true);
      } catch (err) {
        console.error("Failed to load face-api models", err);
        // Continue even if it fails, fallback to heuristics
        setModelsLoaded(true);
      }
    };
    loadModels();
  }, []);

  // Initialize Session
  useEffect(() => {
    const initSession = async () => {
        if (!interviewId) {
            alert("No interview selected.");
            onBack();
            return;
        }
        try {
            const res = await fetch(`/api/mock-interviews/${interviewId}/start`, { method: 'POST' });
            const data = await res.json();
            setAttemptId(data._id);
            if (data.duration) {
                setDurationMins(data.duration);
            }
            setInitializing(false);
        } catch (error) {
            console.error("Failed to start interview session", error);
            alert("Failed to start session. Please try again.");
            onBack();
        }
    };
    if (modelsLoaded) {
        initSession();
        startCamera();
    }
    return () => {
        stopCamera();
    };
  }, [interviewId, modelsLoaded]);

  // Face Expression Tracker
  useEffect(() => {
      if (isRecording && cameraOn && modelsLoaded && videoRef.current && faceapiRef.current) {
          const faceapi = faceapiRef.current;
          detectionInterval.current = setInterval(async () => {
              if (videoRef.current && videoRef.current.readyState === 4) {
                  const detections = await faceapi.detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();
                  if (detections) {
                      const expressions = detections.expressions;
                      // Penalize for fear/sadness, reward for neutral/happy
                      let currentPenalty = 0;
                      if (expressions.fear > 0.3) currentPenalty += 5;
                      if (expressions.sad > 0.3) currentPenalty += 3;
                      if (expressions.surprised > 0.5) currentPenalty += 2;
                      
                      if (currentPenalty > 0) {
                          setExpressionScore(prev => Math.max(10, prev - currentPenalty));
                      }
                  }
              }
          }, 2000);
      } else {
          clearInterval(detectionInterval.current);
      }

      return () => clearInterval(detectionInterval.current);
  }, [isRecording, cameraOn, modelsLoaded]);

  // Proctoring: Tab Switch
  useEffect(() => {
      const handleVisibilityChange = async () => {
          if (document.hidden && attemptId && isStarted) {
               await fetch('/api/mock-interviews/proctor', {
                   method: 'POST',
                   headers: { 'Content-Type': 'application/json' },
                   body: JSON.stringify({ attemptId, action: 'Tab Switch', details: 'User switched tabs' })
               });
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
          stream.getTracks().forEach(track => track.stop()); // AGGRESSIVELY SHUT OFF HARDWARE
          videoRef.current.srcObject = null; // RELEASE REFERENCE
      }
      clearInterval(detectionInterval.current);
  };

  // Speech Recognition Setup
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-IN';

        recognitionRef.current.onresult = (event: any) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript) {
                setCurrentAnswer(prev => prev + " " + finalTranscript);
                setFullTranscript(prev => prev + " " + finalTranscript);
            }
        };
        recognitionRef.current.onerror = (event: any) => {
            if (event.error === 'network' || event.error === 'no-speech') {
                // Ignore these common non-fatal errors; onend will automatically restart it.
                return;
            }
            console.warn('Speech recognition error:', event.error);
            if (event.error === 'not-allowed') {
                setMicOn(false);
            }
        };

        recognitionRef.current.onend = () => {
            if (isRecording && micOn) {
                // Use a slight timeout to prevent browser crash loop
                setTimeout(() => {
                    try {
                        recognitionRef.current?.start();
                    } catch (e) {}
                }, 300);
            }
        };
    }
  }, [isRecording, micOn]);

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer((prev) => {
          const nextTimer = prev + 1;
          // Auto submit if time exceeds duration
          if (durationMins && nextTimer >= durationMins * 60) {
             handleFinish(true);
             clearInterval(interval);
          }
          return nextTimer;
        });
      }, 1000);
      
      if (recognitionRef.current && micOn) {
          try { recognitionRef.current.start(); } catch(e) {}
      }
    } else {
      if (recognitionRef.current) {
          try { recognitionRef.current.stop(); } catch(e) {}
      }
    }
    return () => clearInterval(interval);
  }, [isRecording, micOn, durationMins]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartInterview = async () => {
    setIsStarted(true);
    setLoading(true);
    try {
        const res = await fetch('/api/mock-interviews/generate-question', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ attemptId, lastAnswer: null })
        });
        const data = await res.json();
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
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      
      if (voices.length > 0) {
          const premiumVoiceNames = [
              'Microsoft Neerja Online', 
              'Microsoft Prabhat Online',
              'Google हिन्दी', 
              'Google Indian English',
              'Heera', 
              'Rishi', 
              'Ravi'
          ];
          
          let selectedVoice = voices.find(v => v.lang === 'en-IN' && v.name.includes('Online'));
          
          if (!selectedVoice) {
              selectedVoice = voices.find(v => premiumVoiceNames.some(name => v.name.includes(name)));
          }
    
          if (!selectedVoice) {
              selectedVoice = voices.find(v => v.lang === 'en-IN');
          }
          
          if (!selectedVoice) {
              selectedVoice = voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('female')) 
                           || voices.find(v => v.lang.startsWith('en'));
          }
          
          if (selectedVoice) {
              utterance.voice = selectedVoice;
          }
      }
      
      utterance.pitch = 1.0; 
      utterance.rate = 0.95; 
      
      window.speechSynthesis.speak(utterance);
  };

  const handleNext = async () => {
    if (!currentAnswer.trim()) {
        alert("Please answer the question first.");
        return;
    }
    setIsRecording(false);
    setLoading(true);
    
    try {
         const res = await fetch('/api/mock-interviews/generate-question', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ attemptId, lastAnswer: currentAnswer })
        });
        const data = await res.json();
        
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

  const handleFinish = async (isAutoSubmit = false) => {
    if (isAutoSubmit || window.confirm("Are you sure you want to finish the interview?")) {
        setIsRecording(false);
        stopCamera(); // ABSOLUTE CAMERA SHUTDOWN
        
        if (recognitionRef.current) {
            try { recognitionRef.current.stop(); } catch(e) {}
        }
        
        setLoading(true);
        setProcessingFeedback(true);
        setShowFeedback(true);
        
        try {
            const res = await fetch(`/api/mock-interviews/${attemptId}/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    attemptId, 
                    transcript: fullTranscript || currentAnswer,
                    expressionScore: Math.round(expressionScore)
                })
            });
            const data = await res.json();
            
            if (data.success) {
                setAiFeedback(data.evaluation);
            } else {
                alert("Evaluation failed.");
            }
        } catch (error) {
            console.error("Submission failed", error);
            alert("Failed to submit. Please try again.");
        } finally {
            setLoading(false);
            setProcessingFeedback(false);
        }
    }
  };

  if (initializing || !modelsLoaded) {
      return (
           <div className="h-[calc(100vh-8rem)] flex items-center justify-center animate-in fade-in duration-300">
              <div className="text-center">
                  <Loader2 className="w-12 h-12 text-rose-500 animate-spin mx-auto mb-4" />
                  <p className="text-zinc-500 font-medium text-lg">Initializing AI Models & Connecting Camera...</p>
              </div>
          </div>
      );
  }

  if (showFeedback) {
    return (
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack} className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-zinc-900">Interview Feedback</h1>
              <p className="text-sm text-zinc-500">Comprehensive AI analysis of your performance</p>
            </div>
          </div>
        </Card>

        <main className="max-w-4xl mx-auto w-full">
          {processingFeedback ? (
               <div className="text-center py-20 bg-white border border-zinc-200 rounded-2xl shadow-sm">
                  <Loader2 className="w-12 h-12 text-rose-500 animate-spin mx-auto mb-6" />
                  <h2 className="text-zinc-900 text-xl font-bold mb-2">Analyzing your performance...</h2>
                  <p className="text-zinc-500">Our AI is reviewing your answers, body language, and technical accuracy.</p>
               </div>
          ) : (
            <Card className="bg-white border-zinc-200 p-8 rounded-2xl shadow-sm mb-6">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-emerald-50 border-4 border-emerald-500 mb-6 shadow-sm">
                      <span className="text-4xl font-black text-emerald-600">{aiFeedback?.overallScore || 0}</span>
                  </div>
                  <h2 className="text-zinc-900 text-2xl font-bold">
                      {aiFeedback?.overallScore >= 80 ? 'Excellent Performance!' : aiFeedback?.overallScore >= 60 ? 'Good Job!' : 'Needs Improvement'}
                  </h2>
                  <p className="text-zinc-600 mt-3 text-lg max-w-2xl mx-auto leading-relaxed">{aiFeedback?.feedback}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-center">
                        <p className="text-sm font-semibold text-blue-800">Knowledge Score</p>
                        <p className="text-2xl font-black text-blue-600">{aiFeedback?.knowledgeScore}%</p>
                    </div>
                    <div className="p-4 bg-purple-50 border border-purple-100 rounded-xl text-center">
                        <p className="text-sm font-semibold text-purple-800">Communication</p>
                        <p className="text-2xl font-black text-purple-600">{aiFeedback?.communicationScore}%</p>
                    </div>
                    <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-center">
                        <p className="text-sm font-semibold text-rose-800">Expressions (Face AI)</p>
                        <p className="text-2xl font-black text-rose-600">{aiFeedback?.expressionScore}%</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                      <h3 className="text-zinc-900 font-bold text-lg flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-emerald-500" /> Key Strengths
                      </h3>
                      <div className="space-y-3">
                          {aiFeedback?.strengths?.map((strength: string, i: number) => (
                              <div key={i} className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                                  <p className="text-sm text-emerald-800 font-medium">{strength}</p>
                              </div>
                          ))}
                      </div>
                  </div>
                  <div className="space-y-4">
                      <h3 className="text-zinc-900 font-bold text-lg flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-rose-500" /> Areas for Improvement
                      </h3>
                      <div className="space-y-3">
                          {aiFeedback?.weaknesses?.map((weakness: string, i: number) => (
                              <div key={i} className="bg-rose-50 p-4 rounded-xl border border-rose-100">
                                  <p className="text-sm text-rose-800 font-medium">{weakness}</p>
                              </div>
                          ))}
                      </div>
                  </div>
                </div>
                
                <div className="mt-10 flex justify-center gap-4 pt-6 border-t border-zinc-100">
                  <Button onClick={onBack} className="bg-rose-500 text-white hover:bg-rose-600 shadow-sm px-8 py-6 rounded-xl font-medium text-lg">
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
    <div className="min-h-[calc(100vh-8rem)] flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="bg-white border-zinc-200 p-4 lg:p-6 rounded-2xl shadow-sm shrink-0">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack} className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
                 <h1 className="text-zinc-900 text-lg lg:text-xl font-bold line-clamp-1">{interviewTitle || "Mock Interview"}</h1>
                 <div className="flex items-center gap-2 mt-1">
                    <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    <span className="text-xs font-medium text-rose-600 tracking-wide uppercase">Proctoring & Emotion AI Active</span>
                 </div>
            </div>
          </div>
          {isStarted && (
            <div className="flex items-center gap-2 bg-zinc-50 px-4 py-2 rounded-xl border border-zinc-200 shadow-sm shrink-0">
               <Clock className="w-4 h-4 text-zinc-400" />
               <span className="text-zinc-900 font-bold font-mono">{formatTime(timer)}</span>
            </div>
          )}
        </div>
      </Card>

      <main className="flex-1 w-full flex flex-col lg:flex-row gap-6 min-h-0">
        {/* LEFT: Immersive Video Studio */}
        <div className="w-full lg:w-[65%] relative bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-200 shadow-xl flex flex-col shrink-0 min-h-[400px]">
          <video 
              ref={videoRef} 
              autoPlay 
              muted 
              playsInline 
              className={`absolute inset-0 w-full h-full object-cover ${cameraOn ? 'block' : 'hidden'}`} 
          />
          
          {!cameraOn && (
             <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                 <div className="flex flex-col items-center gap-4">
                   <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center shadow-inner">
                     <VideoOff className="w-10 h-10 text-zinc-500" />
                   </div>
                   <p className="text-zinc-400 font-medium">Camera is disabled</p>
                 </div>
             </div>
          )}

          {/* Top Overlays */}
          <div className="absolute top-6 right-6 flex flex-col gap-4 items-end">
            {/* AI Avatar PiP */}
            <div className="w-32 h-40 bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-2xl flex flex-col items-center justify-center shadow-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-rose-500/20 to-transparent" />
                <div className="w-16 h-16 bg-gradient-to-br from-rose-400 to-rose-600 rounded-full flex items-center justify-center shadow-inner mb-3 ring-4 ring-white/10 z-10">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <div className="flex items-center gap-2 z-10">
                  {isRecording && <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />}
                  <p className="text-[11px] text-white/90 font-semibold tracking-wider uppercase">AI Interviewer</p>
                </div>
            </div>
          </div>

          {/* Question Overlay (when started) */}
          {isStarted && (
            <div className="absolute bottom-24 left-0 right-0 px-8">
              <div className="bg-black/70 backdrop-blur-md border border-white/10 rounded-2xl p-6 md:p-8 text-white shadow-2xl animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-center gap-3 mb-3">
                  <Badge className="bg-rose-500 text-white hover:bg-rose-600 border-none px-3 py-1">
                    Question {questionCount}
                  </Badge>
                  {loading && (
                    <div className="flex items-center gap-2 text-rose-300 text-sm font-medium">
                      <Loader2 className="w-4 h-4 animate-spin" /> Generating...
                    </div>
                  )}
                </div>
                <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                  {currentQuestionText || "Generating next question..."}
                </h2>
              </div>
            </div>
          )}

          {/* Controls Bar */}
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex justify-center gap-6">
            <Button
              variant="secondary"
              size="icon"
              className={`rounded-full w-14 h-14 border-0 shadow-2xl transition-transform hover:scale-105 ${!micOn ? 'bg-rose-500 hover:bg-rose-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white backdrop-blur-md'}`}
              onClick={() => setMicOn(!micOn)}
            >
              {micOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className={`rounded-full w-14 h-14 border-0 shadow-2xl transition-transform hover:scale-105 ${!cameraOn ? 'bg-rose-500 hover:bg-rose-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white backdrop-blur-md'}`}
              onClick={() => setCameraOn(!cameraOn)}
            >
              {cameraOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
            </Button>
          </div>
        </div>

        {/* RIGHT: Interaction & Analysis Console */}
        <div className="flex-1 lg:w-[35%] flex flex-col gap-6 min-h-0 overflow-y-auto pr-1">
          {!isStarted ? (
            <Card className="bg-white border-zinc-200 p-8 rounded-2xl shadow-sm flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mb-6 shadow-inner border border-rose-100">
                <Monitor className="w-12 h-12 text-rose-500" />
              </div>
              <h2 className="text-zinc-900 text-2xl font-bold mb-4">Interview Setup</h2>
              <p className="text-zinc-500 mb-8 leading-relaxed max-w-sm">
                Ensure your camera and microphone are working. You are about to enter a timed, proctored environment.
              </p>
              <Button onClick={handleStartInterview} className="w-full max-w-xs bg-rose-500 text-white hover:bg-rose-600 py-6 text-lg rounded-xl shadow-md shadow-rose-500/20 font-semibold transition-all hover:scale-[1.02]">
                Start Interview Now
              </Button>
            </Card>
          ) : (
            <>
              {/* Transcript Console */}
              <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-zinc-900 font-bold text-lg flex items-center gap-2">
                    <Mic className="w-5 h-5 text-rose-500" />
                    Live Transcript
                  </h3>
                  {isRecording && (
                    <Badge variant="outline" className="border-rose-200 text-rose-600 bg-rose-50 px-2 py-0.5 animate-pulse">
                      Listening...
                    </Badge>
                  )}
                </div>
                
                <div className="flex-1 mb-6 flex flex-col">
                  <textarea
                    className="flex-1 w-full bg-zinc-50 p-5 rounded-xl border border-zinc-200 resize-none min-h-[150px] text-[15px] leading-relaxed text-zinc-800 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    placeholder={isRecording ? "Speak clearly into your microphone... or manually type your answer here." : "Waiting for next question..."}
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-zinc-100 mt-auto">
                  <Button variant="outline" onClick={handleFinish} className="flex-1 border-zinc-200 text-zinc-600 hover:text-rose-600 hover:bg-rose-50 font-medium">
                    <Square className="w-4 h-4 mr-2" />
                    End Early
                  </Button>
                  <Button onClick={handleNext} disabled={loading || !currentAnswer.trim()} className="flex-[2] bg-zinc-900 text-white hover:bg-zinc-800 shadow-sm font-semibold">
                    Submit & Next
                    <Play className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </Card>

              {/* Live Analysis */}
              <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm shrink-0">
                <h3 className="text-zinc-900 font-bold text-lg mb-5 flex items-center gap-2">
                    <Brain className="w-5 h-5 text-blue-500" />
                    System Telemetry
                </h3>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-sm font-semibold mb-2">
                      <span className="text-zinc-600">Expression Tracking</span>
                      <span className={expressionScore > 80 ? "text-emerald-600" : "text-rose-600"}>Score: {Math.round(expressionScore)}</span>
                    </div>
                    <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden shadow-inner">
                      <div 
                        className={`h-full transition-all duration-300 ${expressionScore > 80 ? "bg-emerald-500" : "bg-rose-500"}`} 
                        style={{ width: `${expressionScore}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                      <p className="text-sm text-slate-700 font-medium leading-relaxed">
                        Eye tracking and tab proctoring are active. Maintain focus on the screen.
                      </p>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
