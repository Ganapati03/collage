import { ArrowLeft, Upload, FileText, CheckCircle, XCircle, TrendingUp, Loader2, Download, AlertCircle, Clock, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useEffect, useState, useRef } from 'react';

// Removed mock API object

interface ResumeScannerProps {
  onBack?: () => void;
}

interface AnalysisResult {
  atsScore: number;
  contentScore: number;
  formatScore: number;
  keywordScore: number;
  strengths: string[];
  improvements: string[];
  missingKeywords: string[];
  summary: string;
}

interface ResumeData {
  id: string;
  fileName: string;
  uploadDate: string;
  atsScore: number;
  version?: number;
  analysis: AnalysisResult;
}

export function ResumeScanner({ onBack }: ResumeScannerProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [history, setHistory] = useState<ResumeData[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoadingHistory(true);
        const res = await fetch('/api/resume/history');
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.resumes)) {
            const mappedHistory = data.resumes.map((r: any) => ({ ...r, id: r._id || r.id }));
            setHistory(mappedHistory);
            if (!resumeData && mappedHistory.length > 0) {
              setResumeData(mappedHistory[0]);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load resume history', err);
      } finally {
        setLoadingHistory(false);
      }
    };
    fetchHistory();
  }, []);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(file.type)) {
        setError('Please upload a PDF, DOC, or DOCX file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }
    setUploading(true);
    setAnalyzing(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('resume', selectedFile);
      
      const res = await fetch('/api/resume/upload', {
        method: 'POST',
        body: formData
      });
      
      const data = await res.json();
      
      if (res.ok && data.success) {
        setResumeData(data.resume);
        setHistory(prev => {
          const withoutSameId = prev.filter(r => r.id !== data.resume.id);
          return [data.resume, ...withoutSameId];
        });
      } else {
        setError(data.error || 'Failed to analyze resume. Please try again.');
      }
    } catch (err: any) {
      console.error('Upload error:', err);
      setError('Network error: Failed to upload and analyze resume.');
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    
    // Optimistic UI update
    setHistory(prev => prev.filter(r => r.id !== id));
    if (resumeData && resumeData.id === id) {
      setResumeData(null);
    }

    try {
      const res = await fetch(`/api/resume/delete?id=${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        alert('Resume deleted successfully.');
      } else {
        // Revert UI if failed
        alert('Failed to delete resume: ' + (data.error || 'Unknown error'));
        // In a real app we'd fetchHistory() here to restore state
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Network error while deleting resume.');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(file.type)) {
        setError('Please upload a PDF, DOC, or DOCX file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const resetScanner = () => {
    setSelectedFile(null);
    setResumeData(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 60) return 'text-amber-500';
    return 'text-rose-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'bg-amber-50 border-amber-200';
    return 'bg-rose-50 border-rose-200';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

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
            <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900">Resume ATS Scanner</h1>
              <p className="text-sm text-zinc-500">Optimize your resume for Applicant Tracking Systems</p>
            </div>
          </div>
        </div>
      </Card>

      <main className="w-full">
        {!resumeData ? (
          <Card className="bg-white border-zinc-200 p-8 rounded-2xl shadow-sm text-center max-w-3xl mx-auto mt-8">
            <div className="w-20 h-20 rounded-full bg-rose-50 flex items-center justify-center mx-auto mb-6 border border-rose-100">
              <Upload className="w-10 h-10 text-rose-500" />
            </div>
            <h2 className="text-zinc-900 text-2xl font-bold mb-3">Upload Your Resume</h2>
            <p className="text-zinc-500 mb-8 max-w-lg mx-auto leading-relaxed">
              Our AI-powered ATS scanner will analyze your resume and provide actionable feedback to improve your chances with automated recruitment tracking systems.
            </p>
            
            <div 
              className="border-2 border-dashed border-zinc-200 rounded-2xl p-12 mb-8 hover:border-rose-400 hover:bg-rose-50/50 transition-all cursor-pointer group"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-12 h-12 text-zinc-300 mx-auto mb-4 group-hover:text-rose-400 transition-colors" />
              <p className="text-zinc-700 font-medium mb-2">
                {selectedFile ? selectedFile.name : 'Drop your resume here or click to browse'}
              </p>
              <p className="text-zinc-400 text-sm">Supported formats: PDF, DOC, DOCX (Max 5MB)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {error && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-600 text-left">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}
            
            <Button 
              onClick={handleUpload} 
              disabled={!selectedFile || uploading} 
              className="w-full sm:w-auto bg-rose-500 hover:bg-rose-600 text-white font-semibold px-10 py-6 text-lg rounded-xl shadow-sm shadow-rose-500/20"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Analyzing Resume...
                </>
              ) : (
                'Analyze Resume'
              )}
            </Button>
          </Card>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: ATS Score & Action */}
              <Card className="bg-white border-zinc-200 p-8 rounded-2xl shadow-sm lg:col-span-2 flex flex-col justify-center text-center items-center">
                <div className={`inline-flex items-center justify-center w-36 h-36 rounded-full border-8 mb-6 shadow-sm ${getScoreBg(resumeData.atsScore)}`}>
                    <div className="flex flex-col items-center justify-center">
                      <span className={`text-5xl font-black ${getScoreColor(resumeData.atsScore)}`}>
                        {resumeData.atsScore}
                      </span>
                    </div>
                </div>
                <h2 className="text-zinc-900 text-2xl font-bold mb-3">ATS Score: {getScoreLabel(resumeData.atsScore)}</h2>
                <p className="text-zinc-600 max-w-xl mx-auto leading-relaxed mb-8">{resumeData.analysis.summary}</p>

                <div className="grid grid-cols-3 gap-4 w-full max-w-lg mb-8">
                  <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4">
                    <div className="text-zinc-500 text-sm font-medium mb-1">Content</div>
                    <div className={`text-2xl font-bold ${getScoreColor(resumeData.analysis.contentScore)}`}>
                      {resumeData.analysis.contentScore}%
                    </div>
                  </div>
                  <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4">
                    <div className="text-zinc-500 text-sm font-medium mb-1">Format</div>
                    <div className={`text-2xl font-bold ${getScoreColor(resumeData.analysis.formatScore)}`}>
                      {resumeData.analysis.formatScore}%
                    </div>
                  </div>
                  <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4">
                    <div className="text-zinc-500 text-sm font-medium mb-1">Keywords</div>
                    <div className={`text-2xl font-bold ${getScoreColor(resumeData.analysis.keywordScore)}`}>
                      {resumeData.analysis.keywordScore}%
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 w-full max-w-lg">
                  <Button 
                    className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-semibold py-6 rounded-xl shadow-sm"
                    onClick={resetScanner}
                  >
                    Scan New Resume
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 border-zinc-200 text-zinc-700 hover:bg-zinc-50 py-6 rounded-xl font-semibold"
                    onClick={() => window.open(`/api/resume/view?id=${resumeData.id}`, '_blank')}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    View Resume
                  </Button>
                </div>
              </Card>

              {/* Right Column: ATS History */}
              <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm lg:col-span-1 flex flex-col max-h-[600px]">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-zinc-400" />
                    <h2 className="text-zinc-900 font-bold text-lg">Scan History</h2>
                  </div>
                  {loadingHistory && (
                    <span className="text-xs text-zinc-500 flex items-center gap-1 font-medium bg-zinc-100 px-2 py-1 rounded-md">
                      <Loader2 className="w-3 h-3 animate-spin" /> Syncing
                    </span>
                  )}
                </div>
                
                {history.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-center p-6">
                     <p className="text-zinc-500 text-sm">No previous scans found. Upload a resume to generate your first ATS score.</p>
                  </div>
                ) : (
                  <div className="space-y-3 overflow-y-auto pr-2 flex-1">
                    {history.map((entry) => (
                      <div key={entry.id} className="relative group flex items-center">
                        <button
                          type="button"
                          onClick={() => setResumeData(entry)}
                          className={`flex-1 flex items-center justify-between p-4 rounded-xl border text-left transition-all ${
                            resumeData && resumeData.id === entry.id
                              ? 'border-rose-300 bg-rose-50 shadow-sm'
                              : 'border-zinc-200 bg-zinc-50/50 hover:border-zinc-300 hover:bg-zinc-50'
                          }`}
                        >
                          <div className="flex-1 min-w-0 pr-4">
                            <p className="text-sm font-semibold text-zinc-900 truncate mb-1">
                              {entry.fileName}
                            </p>
                            <div className="flex items-center gap-2">
                               <p className="text-xs text-zinc-500">
                                 {new Date(entry.uploadDate).toLocaleDateString()}
                               </p>
                               {typeof entry.version === 'number' && (
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-zinc-200 text-zinc-600 border-none">
                                    v{entry.version}
                                  </Badge>
                               )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className={`text-lg font-bold ${getScoreColor(entry.atsScore)}`}>
                              {entry.atsScore}
                            </span>
                            {resumeData && resumeData.id === entry.id && (
                              <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">
                                Active
                              </span>
                            )}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDelete(e, entry.id)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/90 shadow-sm text-zinc-400 hover:text-white hover:bg-rose-500 rounded-lg opacity-0 group-hover:opacity-100 transition-all border border-zinc-200 hover:border-rose-500"
                          title="Delete Resume"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Detailed Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white border-zinc-200 p-6 md:p-8 rounded-2xl shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                     <CheckCircle className="w-5 h-5 text-emerald-500" />
                  </div>
                  <h2 className="text-zinc-900 text-xl font-bold">Key Strengths</h2>
                </div>
                <div className="space-y-3">
                  {resumeData.analysis.strengths.map((strength, index) => (
                    <div key={index} className="flex items-start gap-3 bg-emerald-50/50 border border-emerald-100 rounded-xl p-4">
                      <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <p className="text-emerald-900 text-sm font-medium leading-relaxed">{strength}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="bg-white border-zinc-200 p-6 md:p-8 rounded-2xl shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                     <TrendingUp className="w-5 h-5 text-amber-500" />
                  </div>
                  <h2 className="text-zinc-900 text-xl font-bold">Areas to Improve</h2>
                </div>
                <div className="space-y-3">
                  {resumeData.analysis.improvements.map((improvement, index) => (
                    <div key={index} className="flex items-start gap-3 bg-amber-50/50 border border-amber-100 rounded-xl p-4">
                      <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <p className="text-amber-900 text-sm font-medium leading-relaxed">{improvement}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Missing Keywords Section */}
            {resumeData.analysis.missingKeywords.length > 0 && (
              <Card className="bg-white border-zinc-200 p-6 md:p-8 rounded-2xl shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                   <div>
                     <h2 className="text-zinc-900 text-xl font-bold flex items-center gap-2">
                       <XCircle className="w-5 h-5 text-rose-500" />
                       Missing Keywords
                     </h2>
                     <p className="text-zinc-500 text-sm mt-1">
                       Adding these missing keywords can significantly boost your ATS score:
                     </p>
                   </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {resumeData.analysis.missingKeywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 text-sm font-semibold">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
