"use client";

import { useState, useEffect } from 'react';
import { Search, MessageSquare, ArrowUp, ArrowDown, Share2, BadgeCheck, Flame, Hash, Plus, MoreHorizontal, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const CHANNELS = [
  { id: 'all', name: 'All Discussions', icon: Flame },
  { id: 'interview-prep', name: 'Interview Experiences', icon: Hash },
  { id: 'referrals', name: 'Referrals & Jobs', icon: Hash },
  { id: 'general', name: 'General Q&A', icon: Hash },
  { id: 'success-stories', name: 'Success Stories', icon: Hash }
];

export function CommunityForum() {
  const [activeChannel, setActiveChannel] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // New Post State
  const [isNewPostModalOpen, setIsNewPostModalOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostChannel, setNewPostChannel] = useState('general');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/community/posts');
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (error) {
      console.error('Failed to fetch posts', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostTitle || !newPostContent) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newPostTitle,
          content: newPostContent,
          channel: newPostChannel,
        })
      });
      if (res.ok) {
        setIsNewPostModalOpen(false);
        setNewPostTitle('');
        setNewPostContent('');
        fetchPosts(); // Refresh list
      }
    } catch (error) {
       console.error(error);
       alert('Error creating post');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpvote = async (id: string) => {
     try {
       const res = await fetch(`/api/community/posts/${id}/upvote`, {
           method: 'PUT'
       });
       if (res.ok) {
           const data = await res.json();
           setPosts(prev => prev.map(p => p.id === id ? { ...p, upvotes: data.upvotes } : p));
       }
     } catch(e) {
         console.error('Failed to upvote', e);
     }
  };

  const filteredPosts = posts.filter(post => {
    const matchesChannel = activeChannel === 'all' || post.channel === activeChannel;
    const matchesSearch = post.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          post.content?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesChannel && matchesSearch;
  });

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 h-[calc(100vh-8rem)]">
      
      {/* Left Sidebar - Channels */}
      <div className="w-full lg:w-64 shrink-0 flex flex-col gap-6">
        <Button onClick={() => setIsNewPostModalOpen(true)} className="w-full bg-rose-500 hover:bg-rose-600 text-white rounded-xl h-12 shadow-sm font-bold text-base">
          <Plus className="w-5 h-5 mr-2" /> New Post
        </Button>

        <div className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-sm flex-1">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4 px-2">Spaces</p>
          <div className="space-y-1">
            {CHANNELS.map(channel => (
              <button
                key={channel.id}
                onClick={() => setActiveChannel(channel.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeChannel === channel.id
                    ? 'bg-rose-50 text-rose-700'
                    : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                }`}
              >
                <channel.icon className={`w-4 h-4 ${activeChannel === channel.id ? 'text-rose-500' : 'text-zinc-400'}`} />
                {channel.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Feed */}
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto hide-scrollbar space-y-6 pb-8">
        
        {/* Search Header */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-sm flex items-center gap-4 shrink-0 sticky top-0 z-10">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input 
              placeholder="Search discussions..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 bg-zinc-50 border-zinc-200 rounded-xl focus-visible:ring-rose-500"
            />
          </div>
          <Button variant="outline" className="border-zinc-200 text-zinc-700 font-semibold rounded-xl px-6 h-10">
            Sort: Top
          </Button>
        </div>

        {/* Posts List */}
        <div className="space-y-4">
          {loading ? (
             <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
            </div>
          ) : filteredPosts.length > 0 ? (
            filteredPosts.map(post => (
              <Card key={post.id} className="bg-white border-zinc-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                
                {/* Post Author Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10 shadow-sm border border-zinc-100">
                      <AvatarImage src={post.author.image} />
                      <AvatarFallback>{post.author.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-zinc-900">{post.author.name}</span>
                        {post.author.verified && (
                          <BadgeCheck className="w-4 h-4 text-blue-500 fill-blue-50" />
                        )}
                        {post.author.isAlumni && (
                          <Badge className="bg-rose-50 text-rose-700 hover:bg-rose-50 border-rose-200 ml-2 py-0 h-5 text-[10px] font-bold">ALUMNI</Badge>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 font-medium">{post.author.role} &bull; {new Date(post.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <button className="text-zinc-400 hover:text-zinc-600 transition-colors">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>

                {/* Post Content */}
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 mb-2">{post.title}</h3>
                  <p className="text-zinc-600 text-sm leading-relaxed whitespace-pre-line line-clamp-3">
                    {post.content}
                  </p>
                </div>

                {/* Post Actions */}
                <div className="flex items-center gap-6 mt-6">
                  <div className="flex items-center bg-zinc-50 border border-zinc-200 rounded-full">
                    <button onClick={() => handleUpvote(post.id)} className="p-2 text-zinc-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-l-full transition-colors group">
                      <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                    <span className="px-2 text-sm font-bold text-zinc-700 min-w-[2.5rem] text-center">{post.upvotes}</span>
                    <button className="p-2 text-zinc-500 hover:text-rose-600 hover:bg-rose-50 rounded-r-full transition-colors group">
                      <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                    </button>
                  </div>
                  
                  <button className="flex items-center gap-2 text-zinc-500 hover:text-blue-600 transition-colors font-medium text-sm group">
                    <div className="p-1.5 rounded-full group-hover:bg-blue-50 transition-colors">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    {post.comments} Comments
                  </button>

                  <button className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors font-medium text-sm group ml-auto">
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                </div>

              </Card>
            ))
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-zinc-200 border-dashed">
              <MessageSquare className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-zinc-900">No discussions found</h3>
              <p className="text-zinc-500 mt-1">Try selecting a different space or adjusting your search.</p>
            </div>
          )}
        </div>
      </div>

       {/* New Post Modal */}
       {isNewPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-zinc-100">
              <h3 className="text-xl font-bold text-zinc-900">Create New Post</h3>
              <button onClick={() => setIsNewPostModalOpen(false)} className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              
              <div className="space-y-3">
                <Label className="text-zinc-700 font-bold">Space</Label>
                <div className="flex flex-wrap gap-2">
                    {CHANNELS.filter(c => c.id !== 'all').map(c => (
                        <button
                            key={c.id}
                            onClick={() => setNewPostChannel(c.id)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                                newPostChannel === c.id 
                                ? 'bg-zinc-900 text-white shadow-md' 
                                : 'bg-zinc-50 border border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                            }`}
                        >
                            {c.name}
                        </button>
                    ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-zinc-700 font-bold">Title</Label>
                <Input 
                  placeholder="What do you want to ask or share?" 
                  className="h-12 bg-zinc-50 border-zinc-200 rounded-xl focus-visible:ring-rose-500"
                  value={newPostTitle}
                  onChange={e => setNewPostTitle(e.target.value)}
                />
              </div>

              <div className="space-y-3">
                <Label className="text-zinc-700 font-bold">Content</Label>
                <Textarea 
                  placeholder="Provide more details..." 
                  className="min-h-[150px] bg-zinc-50 border-zinc-200 rounded-xl focus-visible:ring-rose-500 resize-none"
                  value={newPostContent}
                  onChange={e => setNewPostContent(e.target.value)}
                />
              </div>

              <Button 
                onClick={handleCreatePost} 
                disabled={isSubmitting || !newPostTitle || !newPostContent}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white rounded-xl h-12 font-bold shadow-sm"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Post Discussion'}
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
