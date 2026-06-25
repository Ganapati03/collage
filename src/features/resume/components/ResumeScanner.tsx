import { ArrowLeft, Upload, FileText, CheckCircle, XCircle, TrendingUp, Loader2, Download, AlertCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useEffect, useState, useRef } from 'react';

// Mock API for UI rendering
const mockHistory = [
  {
    id: '1',
    fileName: 'John_Doe_Resume_v1.pdf',
    uploadDate: new Date(Date.now() - 86400000).toISOString(),
    atsScore: 65,
    version: 1,
    analysis: {
      atsScore: 65,
      contentScore: 70,
      formatScore: 80,
      keywordScore: 45,
      strengths: ['Clear formatting', 'Education listed clearly'],
      improvements: ['Add more quantifiable achievements', 'Include relevant coursework'],
      missingKeywords: ['React', 'Node.js', 'TypeScript', 'Docker'],
      summary: 'Your resume has a good basic structure but lacks important keywords and quantifiable results.'
    }
  }
];

const api = {
  get: async (url: string) => {
    if (url === '/resume/history') {
      return { data: { resumes: mockHistory } };
    }
    return { data: {} };
  },
  post: async (url: string, data: any) => {
    if (url === '/resume/upload') {
      // Simulate network delay
      await new Promise(r => setTimeout(r, 2000));
      return {
        data: {
          success: true,
          resume: {
            id: Date.now().toString(),
            fileName: data.get('resume')?.name || 'New_Resume.pdf',
            uploadDate: new Date().toISOString(),
            atsScore: 88,
            version: 2,
            analysis: {
              atsScore: 88,
              contentScore: 85,
              formatScore: 92,
              keywordScore: 86,
              strengths: ['Excellent quantifiable achievements', 'Strong action verbs used', 'Good keyword density'],
              improvements: ['Consider a more modern layout', 'Reduce bullet points in older roles'],
              missingKeywords: ['GraphQL', 'Kubernetes'],
              summary: 'Strong resume! You have successfully included relevant keywords and highlighted your achievements.'
            }
          }
        }
      };
    }
    return { data: { success: false } };
  }
};

interface ResumeScannerProps {
  onBack: () => void;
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

  // Load historical ATS scores for the logged-in student so they can see previous versions
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoadingHistory(true);
        const { data } = await api.get('/resume/history');
        if (data && Array.isArray(data.resumes)) {
          const mappedHistory = data.resumes.map((r: any) => ({ ...r, id: r._id || r.id }));
          setHistory(mappedHistory);
          // If no current result is selected yet, default to the latest entry
          if (!resumeData && mappedHistory.length > 0) {
            setResumeData(mappedHistory[0]);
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
      // Validate file type
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(file.type)) {
        setError('Please upload a PDF, DOC, or DOCX file');
        return;
      }
      
      // Validate file size (5MB)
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

      const { data } = await api.post('/resume/upload', formData);

      if (data.success) {
        setResumeData(data.resume);
        // Keep local version history in sync so latest ATS score is immediately visible
        setHistory(prev => {
          const withoutSameId = prev.filter(r => r.id !== data.resume.id);
          return [data.resume, ...withoutSameId];
        });
      } else {
        setError('Failed to analyze resume. Please try again.');
      }
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.response?.data?.message || 'Failed to upload and analyze resume. Please try again.');
    } finally {
      setUploading(false);
      setAnalyzing(false);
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
    if (score >= 80) return 'text-[#2EC866]';
    if (score >= 60) return 'text-yellow-500';
    return 'text-orange-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-black hover:text-black"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <div className="flex items-center gap-2">
              <FileText className="size-6 text-[#2EC866]" />
              <h1 className="text-white text-xl font-semibold">Resume ATS Scanner</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {!resumeData ? (
          <Card className="bg-[#161b22] border-[#30363d] p-8">
            <div className="text-center">
              <div className="size-20 rounded-full bg-[#2EC866]/10 flex items-center justify-center mx-auto mb-4">
                <Upload className="size-10 text-[#2EC866]" />
              </div>
              <h2 className="text-white text-2xl font-semibold mb-2">Upload Your Resume</h2>
              <p className="text-gray-400 mb-6 max-w-md mx-auto">
                Our AI-powered ATS scanner will analyze your resume and provide actionable feedback to improve your chances with applicant tracking systems.
              </p>

              <div 
                className="border-2 border-dashed border-[#30363d] rounded-lg p-12 mb-6 hover:border-[#2EC866] transition-colors cursor-pointer"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-12 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-300 mb-2">
                  {selectedFile ? selectedFile.name : 'Drop your resume here or click to browse'}
                </p>
                <p className="text-gray-500 text-sm">Supported formats: PDF, DOC, DOCX (Max 5MB)</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2 text-red-400">
                  <AlertCircle className="size-5" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              <Button 
                onClick={handleUpload} 
                disabled={!selectedFile || uploading} 
                className="bg-[#2EC866] hover:bg-[#26a356] text-black font-semibold px-8"
              >
                {uploading ? (
                  <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Analyzing Resume...
                  </>
                ) : (
                  'Analyze Resume'
                )}
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* ATS Score */}
            <Card className="bg-[#161b22] border-[#30363d] p-8">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center size-32 rounded-full bg-[#2EC866]/10 border-4 border-[#2EC866] mb-4">
                  <div className="text-center">
                    <div className={`text-4xl font-bold ${getScoreColor(resumeData.atsScore)}`}>
                      {resumeData.atsScore}
                    </div>
                    <div className="text-gray-400 text-sm">/ 100</div>
                  </div>
                </div>
                <h2 className="text-white text-2xl font-semibold mb-2">ATS Score: {getScoreLabel(resumeData.atsScore)}</h2>
                <p className="text-gray-400">{resumeData.analysis.summary}</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-center">
                  <div className="text-white text-sm mb-2">Content</div>
                  <div className={`text-2xl font-bold ${getScoreColor(resumeData.analysis.contentScore)}`}>
                    {resumeData.analysis.contentScore}%
                  </div>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-center">
                  <div className="text-white text-sm mb-2">Format</div>
                  <div className={`text-2xl font-bold ${getScoreColor(resumeData.analysis.formatScore)}`}>
                    {resumeData.analysis.formatScore}%
                  </div>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-center">
                  <div className="text-white text-sm mb-2">Keywords</div>
                  <div className={`text-2xl font-bold ${getScoreColor(resumeData.analysis.keywordScore)}`}>
                    {resumeData.analysis.keywordScore}%
                  </div>
                </div>
              </div>
            </Card>

            {/* ATS History / Previous Scans */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="size-4 text-[#2EC866]" />
                  <h2 className="text-white text-lg font-semibold">Resume ATS History</h2>
                </div>
                {loadingHistory && (
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Loader2 className="size-3 animate-spin" />
                    Syncing
                  </span>
                )}
              </div>
              {history.length === 0 ? (
                <p className="text-gray-500 text-sm">
                  No previous scans found. Upload a resume to generate your first ATS score.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {history.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setResumeData(entry)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md border text-left transition-colors ${
                        resumeData && resumeData.id === entry.id
                          ? 'border-[#2EC866] bg-[#2EC866]/10'
                          : 'border-[#30363d] bg-[#0d1117] hover:border-[#2EC866]/60'
                      }`}
                    >
                      <div>
                        <p className="text-sm text-white">
                          {entry.fileName}
                          {typeof entry.version === 'number' && (
                            <span className="ml-2 text-xs text-gray-400">
                              (v{entry.version})
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500">
                          Uploaded on {new Date(entry.uploadDate).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-semibold ${getScoreColor(entry.atsScore)}`}>
                          {entry.atsScore}/100
                        </span>
                        {resumeData && resumeData.id === entry.id && (
                          <Badge className="bg-[#2EC866] text-black text-[10px] px-2 py-0">
                            Latest
                          </Badge>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Strengths */}
              <Card className="bg-[#161b22] border-[#30363d] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="size-5 text-[#2EC866]" />
                  <h2 className="text-white text-xl font-semibold">Strengths</h2>
                </div>
                <div className="space-y-2">
                  {resumeData.analysis.strengths.map((strength, index) => (
                    <div key={index} className="flex items-start gap-2 bg-[#2EC866]/10 border border-[#2EC866]/30 rounded p-3">
                      <CheckCircle className="size-4 text-[#2EC866] flex-shrink-0 mt-0.5" />
                      <p className="text-gray-300 text-sm">{strength}</p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Areas to Improve */}
              <Card className="bg-[#161b22] border-[#30363d] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="size-5 text-orange-500" />
                  <h2 className="text-white text-xl font-semibold">Areas to Improve</h2>
                </div>
                <div className="space-y-2">
                  {resumeData.analysis.improvements.map((improvement, index) => (
                    <div key={index} className="flex items-start gap-2 bg-orange-500/10 border border-orange-500/30 rounded p-3">
                      <XCircle className="size-4 text-orange-500 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-300 text-sm">{improvement}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Missing Keywords */}
            {resumeData.analysis.missingKeywords.length > 0 && (
              <Card className="bg-[#161b22] border-[#30363d] p-6">
                <h2 className="text-white text-xl font-semibold mb-4">Missing Keywords</h2>
                <p className="text-gray-400 text-sm mb-4">
                  Adding these keywords can improve your ATS score for technical roles:
                </p>
                <div className="flex flex-wrap gap-2">
                  {resumeData.analysis.missingKeywords.map((keyword, index) => (
                    <Badge key={index} variant="outline" className="border-[#30363d] text-gray-300 bg-[#0d1117] px-3 py-1">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}

            {/* Actions */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white text-xl font-semibold mb-4">Next Steps</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  className="bg-[#2EC866] hover:bg-[#26a356] text-black font-semibold"
                  onClick={resetScanner}
                >
                  Scan Another Resume
                </Button>
                <Button 
                  variant="outline" 
                  className="border-[#30363d] text-black hover:bg-[#26a356]"
                  onClick={() => window.print()}
                >
                  <Download className="size-4 mr-2" />
                  Download Report
                </Button>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
