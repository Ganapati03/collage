import { ArrowLeft, Filter, Search, Code2, Bookmark, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import React, { useState, useEffect } from 'react';

interface CodingPracticeProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export function CodingPractice({ onNavigate, onBack }: CodingPracticeProps) {
  const [problems, setProblems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');

  useEffect(() => {
    loadProblems();
    window.addEventListener('dataUpdate', loadProblems);
    return () => window.removeEventListener('dataUpdate', loadProblems);
  }, []);

  const loadProblems = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/coding-questions');
      if (res.ok) {
        const data = await res.json();
        setProblems(data);
      }
    } catch (error) {
      console.error('Failed to load coding problems:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProblems = problems.filter((problem) => {
    const matchesSearch = problem.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'all' || problem.difficulty.toLowerCase() === difficultyFilter;
    const matchesTopic = topicFilter === 'all' || problem.topics.some((t: string) => t.toLowerCase().includes(topicFilter.toLowerCase()));
    
    return matchesSearch && matchesDifficulty && matchesTopic;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'medium':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'hard':
        return 'text-rose-600 bg-rose-50 border-rose-200';
      default:
        return 'text-zinc-600 bg-zinc-50 border-zinc-200';
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Card */}
      <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4 mb-6">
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
              <Code2 className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900">Coding Practice</h1>
              <p className="text-sm text-zinc-500">Master data structures and algorithms</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              placeholder="Search problems..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-500 focus-visible:ring-rose-500"
            />
          </div>
          
          <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
            <SelectTrigger className="w-full md:w-40 bg-zinc-50 border-zinc-200 text-zinc-900 focus:ring-rose-500">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent className="bg-white border-zinc-200">
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>

          <Select value={topicFilter} onValueChange={setTopicFilter}>
            <SelectTrigger className="w-full md:w-40 bg-zinc-50 border-zinc-200 text-zinc-900 focus:ring-rose-500">
              <SelectValue placeholder="Topic" />
            </SelectTrigger>
            <SelectContent className="bg-white border-zinc-200">
              <SelectItem value="all">All Topics</SelectItem>
              <SelectItem value="array">Array</SelectItem>
              <SelectItem value="string">String</SelectItem>
              <SelectItem value="tree">Tree</SelectItem>
              <SelectItem value="graph">Graph</SelectItem>
              <SelectItem value="dynamic">Dynamic Programming</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Problems List */}
      <div>
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-zinc-500 font-medium">{filteredProblems.length} problems found</p>
          <div className="flex gap-2">
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Easy: {problems.filter(p => p.difficulty === 'Easy').length}</Badge>
            <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Medium: {problems.filter(p => p.difficulty === 'Medium').length}</Badge>
            <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200">Hard: {problems.filter(p => p.difficulty === 'Hard').length}</Badge>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
          </div>
        ) : filteredProblems.length === 0 ? (
          <Card className="bg-white border-zinc-200 p-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-zinc-50 rounded-2xl flex items-center justify-center mb-4 border border-zinc-100">
              <Code2 className="w-8 h-8 text-zinc-400" />
            </div>
            <h3 className="text-xl font-bold text-zinc-900 mb-2">No problems found</h3>
            <p className="text-zinc-500 max-w-md">There are no coding practice questions available that match your current filters. Check back later!</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredProblems.map((problem) => (
              <Card
                key={problem.id}
                className="bg-white border-zinc-200 p-5 rounded-2xl hover:border-rose-300 hover:shadow-md transition-all cursor-pointer group"
                onClick={() => onNavigate('code-editor', problem)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {problem.solved && (
                        <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                      <h3 className="text-zinc-900 text-lg font-bold group-hover:text-rose-600 transition-colors">{problem.title}</h3>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {problem.topics.map((topic: string) => (
                        <Badge key={topic} variant="secondary" className="bg-zinc-100 text-zinc-600 hover:bg-zinc-200">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                      <Badge variant="outline" className={getDifficultyColor(problem.difficulty)}>
                        {problem.difficulty}
                      </Badge>
                      <p className="text-zinc-400 text-sm mt-2">Acceptance: <span className="text-zinc-600 font-medium">{problem.acceptance}</span></p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                      }}
                      className="text-zinc-400 hover:text-rose-500 hover:bg-rose-50"
                    >
                      <Bookmark className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
