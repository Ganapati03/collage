"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as faceapi from '@vladmandic/face-api';
import { Camera, Mic, AlertTriangle, ShieldAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProctoringWrapperProps {
  children: React.ReactNode;
  examId: string;
  examType?: string;
  onTerminated?: () => void;
}

export default function ProctoringWrapper({ children, examId, examType = 'MockTest', onTerminated }: ProctoringWrapperProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [warningCount, setWarningCount] = useState(0);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');
  const [isTerminated, setIsTerminated] = useState(false);

  // State to track consecutive violations to avoid spamming
  const noFaceCount = useRef(0);
  const multipleFaceCount = useRef(0);
  const voiceCount = useRef(0);

  const startSession = async () => {
    try {
      const res = await fetch('/api/proctoring/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId, examType }),
      });
      if (res.ok) {
        const data = await res.json();
        setSessionId(data.session._id);
      }
    } catch (e) {
      console.error('Failed to start proctoring session', e);
    }
  };

  const logIncident = useCallback(async (type: string, description: string) => {
    if (!sessionId) return;
    try {
      await fetch('/api/proctoring/incident', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, type, description }),
      });
    } catch (e) {
      console.error('Failed to log incident', e);
    }
  }, [sessionId]);

  const terminateExam = useCallback(async (reason: string) => {
    setIsTerminated(true);
    if (sessionId) {
      await fetch('/api/proctoring/session', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, status: 'terminated' }),
      });
      await logIncident('OFFLINE', `Exam terminated: ${reason}`);
    }
    if (onTerminated) {
      onTerminated();
    }
  }, [sessionId, logIncident, onTerminated]);

  const triggerWarning = useCallback(async (type: string, message: string, incrementWarning: boolean = false) => {
    await logIncident(type, message);
    setWarningMessage(message);
    setShowWarningModal(true);
    
    if (incrementWarning) {
      setWarningCount(prev => {
        const newCount = prev + 1;
        if (newCount >= 4) {
          terminateExam('Maximum warnings exceeded due to tab switching.');
        } else {
          // Update warning count in DB
          if (sessionId) {
            fetch('/api/proctoring/session', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sessionId, warningCount: newCount }),
            }).catch(console.error);
          }
        }
        return newCount;
      });
    }
  }, [logIncident, sessionId, terminateExam]);

  // Handle Tab Switch
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isReady && !isTerminated) {
        triggerWarning('TAB_SWITCH', 'You switched tabs or minimized the browser window. This is a violation.', true);
      }
    };

    const handleBlur = () => {
      if (isReady && !isTerminated) {
        triggerWarning('TAB_SWITCH', 'You clicked outside the exam window. Please stay focused on the exam.', true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isReady, isTerminated, triggerWarning]);

  // Setup Camera and Mic
  useEffect(() => {
    const setupMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        
        // Setup Audio Context for voice detection
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        const source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(analyserRef.current);
        analyserRef.current.fftSize = 256;
        
        setPermissionsGranted(true);
      } catch (err) {
        console.error("Error accessing media devices.", err);
        alert("Camera and Microphone access are required to take this exam.");
      }
    };
    setupMedia();

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current?.state !== 'closed') {
        audioContextRef.current?.close();
      }
    };
  }, []);

  // Load Models
  useEffect(() => {
    const loadModels = async () => {
      try {
        await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
        setModelsLoaded(true);
      } catch (e) {
        console.error("Error loading face tracking models.", e);
      }
    };
    loadModels();
  }, []);

  // Tracking loop
  useEffect(() => {
    if (!isReady || isTerminated || !sessionId) return;

    const trackingInterval = setInterval(async () => {
      // 1. Face Tracking
      if (videoRef.current && videoRef.current.readyState === 4) {
        const detections = await faceapi.detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions());
        
        if (detections.length === 0) {
          noFaceCount.current++;
          if (noFaceCount.current === 5) { // ~5 seconds of no face
            triggerWarning('NO_FACE', 'No face detected in the camera frame. Please position yourself correctly.');
            noFaceCount.current = 0;
          }
        } else {
          noFaceCount.current = 0;
        }

        if (detections.length > 1) {
          multipleFaceCount.current++;
          if (multipleFaceCount.current === 3) {
            triggerWarning('MULTIPLE_FACES', 'Multiple faces detected in the camera frame.');
            multipleFaceCount.current = 0;
          }
        } else {
          multipleFaceCount.current = 0;
        }
      }

      // 2. Audio Tracking
      if (analyserRef.current) {
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteFrequencyData(dataArray);
        
        const average = dataArray.reduce((a, b) => a + b) / bufferLength;
        if (average > 40) { // Threshold for talking/loud noise
          voiceCount.current++;
          if (voiceCount.current === 4) { // Sustained noise
            triggerWarning('VOICE_DETECTED', 'Significant background noise or talking detected.');
            voiceCount.current = 0;
          }
        } else {
          voiceCount.current = 0;
        }
      }

    }, 1000);

    return () => clearInterval(trackingInterval);
  }, [isReady, isTerminated, sessionId, triggerWarning]);

  const handleStartExam = async () => {
    await startSession();
    setIsReady(true);
    
    // Resume audio context if suspended (browser autoplay policy)
    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  if (isTerminated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-red-50 text-red-900 p-6">
        <ShieldAlert size={64} className="mb-4 text-red-600" />
        <h1 className="text-3xl font-bold mb-2">Exam Terminated</h1>
        <p className="text-lg mb-6 max-w-lg text-center">
          Your exam session has been terminated due to a violation of the proctoring rules (e.g., maximum warnings exceeded).
        </p>
        <button onClick={() => router.push('/dashboard/student/assessments')} className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-xl w-full text-center">
          <h1 className="text-2xl font-bold mb-4">Proctored Exam Setup</h1>
          <p className="text-slate-600 mb-6">
            This exam is strictly monitored by AI. Your camera and microphone will be recorded, and tab switching is prohibited.
            You will be allowed a maximum of 3 warnings for tab switching before your exam is automatically terminated.
          </p>
          
          <div className="flex justify-center gap-8 mb-8">
            <div className="flex flex-col items-center">
              <div className={`p-4 rounded-full ${permissionsGranted ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                <Camera size={32} />
              </div>
              <span className="mt-2 text-sm font-medium">Camera</span>
            </div>
            <div className="flex flex-col items-center">
              <div className={`p-4 rounded-full ${permissionsGranted ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                <Mic size={32} />
              </div>
              <span className="mt-2 text-sm font-medium">Microphone</span>
            </div>
            <div className="flex flex-col items-center">
              <div className={`p-4 rounded-full ${modelsLoaded ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                <ShieldAlert size={32} />
              </div>
              <span className="mt-2 text-sm font-medium">AI Models</span>
            </div>
          </div>

          <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden mb-6 relative">
            <video 
              ref={videoRef} 
              autoPlay 
              muted 
              playsInline
              className="w-full h-full object-cover"
            />
          </div>

          <button
            onClick={handleStartExam}
            disabled={!permissionsGranted || !modelsLoaded}
            className="w-full py-3 px-4 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {!permissionsGranted ? 'Waiting for permissions...' : !modelsLoaded ? 'Loading AI...' : 'I Agree, Start Exam'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* Picture in Picture Camera */}
      <div className="fixed bottom-4 right-4 w-48 aspect-video bg-black rounded-lg shadow-xl overflow-hidden z-40 border-2 border-slate-700">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline
          className="w-full h-full object-cover transform -scale-x-100"
        />
        <div className="absolute top-2 left-2 flex gap-1">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[10px] text-white font-bold tracking-widest uppercase">REC</span>
        </div>
      </div>

      {/* Warning Modal */}
      {showWarningModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-red-600 mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">Proctoring Warning</h2>
            <p className="text-slate-600 text-center mb-6">{warningMessage}</p>
            
            {warningCount > 0 && (
              <div className="bg-amber-50 text-amber-800 p-4 rounded-lg mb-6 text-sm font-medium text-center">
                Warning {warningCount} of 3. Your exam will be terminated on the 4th warning.
              </div>
            )}

            <button
              onClick={() => setShowWarningModal(false)}
              className="w-full py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
            >
              Acknowledge & Continue
            </button>
          </div>
        </div>
      )}

      {/* The Actual Exam Content */}
      <div className="pointer-events-auto">
        {children}
      </div>
    </div>
  );
}
