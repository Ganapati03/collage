'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Video, Clock, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export function MockInterviewManager() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [domains, setDomains] = useState('');
  const [duration, setDuration] = useState('30');
  const [questionsCount, setQuestionsCount] = useState('10');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTemplates = async () => {
    try {
      const res = await fetch('/api/admin/mock-interviews');
      const data = await res.json();
      setTemplates(data);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const domainArray = domains.split(',').map(d => d.trim()).filter(Boolean);
      
      const url = editingId ? `/api/admin/mock-interviews/${editingId}` : '/api/admin/mock-interviews';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          domains: domainArray,
          duration: parseInt(duration),
          questionsCount: parseInt(questionsCount),
          difficulty
        })
      });
      
      if (res.ok) {
        setIsCreating(false);
        setEditingId(null);
        setTitle('');
        setDescription('');
        setDomains('');
        setDuration('30');
        setQuestionsCount('10');
        setDifficulty('Intermediate');
        fetchTemplates();
      } else {
        alert("Failed to save template.");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (template: any) => {
      setEditingId(template._id);
      setTitle(template.title);
      setDescription(template.description || '');
      setDomains(template.domains ? template.domains.join(', ') : '');
      setDuration(template.duration.toString());
      setQuestionsCount(template.questionsCount.toString());
      setDifficulty(template.difficulty || 'Intermediate');
      setIsCreating(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this AI Interview Template?")) return;
    
    try {
      const res = await fetch(`/api/admin/mock-interviews/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchTemplates();
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
      return (
          <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
          </div>
      );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center">
            <Video className="w-5 h-5 text-rose-500" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-zinc-900">AI Mock Interviews</h1>
            <p className="text-sm text-zinc-500">Manage the automated interview templates for students</p>
          </div>
        </div>
        <Button 
          onClick={() => {
              if (isCreating) {
                  setIsCreating(false);
                  setEditingId(null);
                  setTitle('');
                  setDescription('');
                  setDomains('');
                  setDuration('30');
                  setQuestionsCount('10');
              } else {
                  setIsCreating(true);
              }
          }}
          className="bg-zinc-900 text-white hover:bg-zinc-800"
        >
          {isCreating ? 'Cancel' : <><Plus className="w-4 h-4 mr-2" /> Create Template</>}
        </Button>
      </div>

      {isCreating && (
        <Card className="p-6 border border-rose-100 bg-rose-50/30 rounded-2xl shadow-sm">
          <h2 className="text-lg font-bold text-zinc-900 mb-4">{editingId ? 'Edit AI Interview' : 'Create New AI Interview'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Interview Title</label>
                <Input 
                  required 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="e.g. Frontend React Developer" 
                  className="bg-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Domains / Skills (comma separated)</label>
                <Input 
                  required 
                  value={domains} 
                  onChange={(e) => setDomains(e.target.value)} 
                  placeholder="e.g. React, JavaScript, CSS" 
                  className="bg-white"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700">Description</label>
              <Input 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="A brief description for the students..." 
                className="bg-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Duration (Minutes)</label>
                <Input 
                  required 
                  type="number"
                  value={duration} 
                  onChange={(e) => setDuration(e.target.value)} 
                  className="bg-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Total Questions</label>
                <Input 
                  required 
                  type="number"
                  value={questionsCount} 
                  onChange={(e) => setQuestionsCount(e.target.value)} 
                  className="bg-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Difficulty</label>
                <select 
                  className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
                <Button type="submit" disabled={isSubmitting} className="bg-rose-500 hover:bg-rose-600 text-white min-w-[120px]">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingId ? 'Save Changes' : 'Publish Template')}
                </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <Card key={template._id} className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm flex flex-col">
            <div className="flex justify-between items-start mb-4">
                <div className="flex flex-wrap gap-2">
                  {template.domains?.slice(0, 2).map((domain: string) => (
                    <Badge key={domain} variant="secondary" className="bg-zinc-100 text-zinc-600 border-none">
                        {domain}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleEdit(template)}
                        className="text-zinc-500 hover:text-blue-600 hover:bg-blue-50"
                    >
                        Edit
                    </Button>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDelete(template._id)}
                        className="text-zinc-400 hover:text-red-500 hover:bg-red-50"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </div>
            
            <h3 className="text-zinc-900 font-bold text-lg mb-2 leading-tight flex items-center gap-2">
              {template.title}
              <Badge variant="outline" className={`text-xs ${template.difficulty === 'Advanced' ? 'border-rose-200 text-rose-600' : template.difficulty === 'Beginner' ? 'border-emerald-200 text-emerald-600' : 'border-blue-200 text-blue-600'}`}>
                {template.difficulty || 'Intermediate'}
              </Badge>
            </h3>
            <p className="text-zinc-500 text-sm mb-6 line-clamp-2 leading-relaxed">
              {template.description || "No description provided."}
            </p>
            
            <div className="mt-auto flex items-center gap-4 text-sm text-zinc-500 font-medium bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-zinc-400" />
                    {template.duration} mins
                </div>
                <div className="w-1 h-1 bg-zinc-300 rounded-full" />
                <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-zinc-400" />
                    {template.questionsCount} Qs
                </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
