import { ArrowLeft, Filter, Search, Code2, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import React, { useState, useEffect } from 'react';

// Temporary mock for dataManager so the UI works
const dataManager = {
  getCodingProblems: async () => {
    return [
      {
        id: '1',
        title: 'Two Sum',
        difficulty: 'Easy',
        topics: ['Array', 'Hash Table'],
        acceptance: '49.2%',
        solved: true,
        description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.',
        sampleInput: 'nums = [2,7,11,15], target = 9',
        sampleOutput: '[0,1]',
        testCases: [{ input: '2 7 11 15\n9', output: '0 1' }]
      },
      {
        id: '2',
        title: 'Add Two Numbers',
        difficulty: 'Medium',
        topics: ['Linked List', 'Math'],
        acceptance: '38.5%',
        solved: false,
        description: 'You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.',
        sampleInput: 'l1 = [2,4,3], l2 = [5,6,4]',
        sampleOutput: '[7,0,8]',
        testCases: [{ input: '2 4 3\n5 6 4', output: '7 0 8' }]
      }
    ];
  }
};

interface CodingPracticeProps {
  onNavigate: (screen: string, data?: any) => void;
  onBack: () => void;
}

export function CodingPractice({ onNavigate, onBack }: CodingPracticeProps) {
  const [problems, setProblems] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');

  useEffect(() => {
    loadProblems();
    window.addEventListener('dataUpdate', loadProblems);
    return () => window.removeEventListener('dataUpdate', loadProblems);
  }, []);

  const loadProblems = async () => {
    const data = await dataManager.getCodingProblems();
    setProblems(data);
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
        return 'text-[#2EC866] border-[#2EC866]';
      case 'medium':
        return 'text-orange-500 border-orange-500';
      case 'hard':
        return 'text-red-500 border-red-500';
      default:
        return 'text-gray-400 border-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117]">
      {/* Header */}
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-black hover:text-black"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Code2 className="size-6 text-[#2EC866]" />
              <h1 className="text-white">DSA Practice</h1>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
              <Input
                placeholder="Search problems..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
              />
            </div>
            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger className="w-full md:w-40 bg-[#0d1117] border-[#30363d] text-white">
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent className="bg-[#161b22] border-[#30363d]">
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
            <Select value={topicFilter} onValueChange={setTopicFilter}>
              <SelectTrigger className="w-full md:w-40 bg-[#0d1117] border-[#30363d] text-white">
                <SelectValue placeholder="Topic" />
              </SelectTrigger>
              <SelectContent className="bg-[#161b22] border-[#30363d]">
                <SelectItem value="all">All Topics</SelectItem>
                <SelectItem value="array">Array</SelectItem>
                <SelectItem value="string">String</SelectItem>
                <SelectItem value="tree">Tree</SelectItem>
                <SelectItem value="graph">Graph</SelectItem>
                <SelectItem value="dynamic">Dynamic Programming</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      {/* Problems List */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-gray-400">{filteredProblems.length} problems found</p>
          <div className="flex gap-2">
            <Badge className="bg-[#2EC866] text-black">Easy: {problems.filter(p => p.difficulty === 'Easy').length}</Badge>
            <Badge className="bg-orange-500 text-white">Medium: {problems.filter(p => p.difficulty === 'Medium').length}</Badge>
            <Badge className="bg-red-500 text-white">Hard: {problems.filter(p => p.difficulty === 'Hard').length}</Badge>
          </div>
        </div>

        <div className="space-y-3">
          {filteredProblems.map((problem) => (
            <Card
              key={problem.id}
              className="bg-[#161b22] border-[#30363d] p-4 hover:border-[#2EC866] transition-colors cursor-pointer"
              onClick={() => onNavigate('code-editor', problem)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {problem.solved && (
                      <div className="size-5 rounded-full bg-[#2EC866] flex items-center justify-center">
                        <svg className="size-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    <h3 className="text-white">{problem.title}</h3>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {problem.topics.map((topic: string) => (
                      <Badge key={topic} variant="outline" className="border-[#30363d] text-gray-400">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <Badge variant="outline" className={getDifficultyColor(problem.difficulty)}>
                      {problem.difficulty}
                    </Badge>
                    <p className="text-gray-400 text-sm mt-1">{problem.acceptance}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation();
                    }}
                    className="text-gray-400 hover:text-[#2EC866]"
                  >
                    <Bookmark className="size-5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
