"use client";

import { useState } from 'react';
import { Search, MessageSquare, ArrowUp, ArrowDown, Share2, BadgeCheck, Flame, Hash, Plus, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

const CHANNELS = [
  { id: 'all', name: 'All Discussions', icon: Flame },
  { id: 'interview-prep', name: 'Interview Experiences', icon: Hash },
  { id: 'referrals', name: 'Referrals & Jobs', icon: Hash },
  { id: 'general', name: 'General Q&A', icon: Hash },
  { id: 'success-stories', name: 'Success Stories', icon: Hash }
];

const MOCK_POSTS = [
  {
    id: '1',
    channel: 'interview-prep',
    author: {
      name: 'Sarah Jenkins',
      role: 'Software Engineer III @ Google',
      image: 'https://i.pravatar.cc/150?img=1',
      isAlumni: true,
      verified: true
    },
    title: 'My Google L4 Interview Experience (Offer)',
    content: "Hi everyone! I recently cleared the Google L4 interviews and wanted to share my experience. The process consisted of 1 phone screen and 4 onsite rounds (3 technical, 1 Googlyness).\n\nFor the technical rounds, focus heavily on Graphs and Dynamic Programming. I was asked a variation of Word Ladder and a complex scheduling problem...",
    upvotes: 342,
    comments: 45,
    timestamp: '2 hours ago'
  },
  {
    id: '2',
    channel: 'referrals',
    author: {
      name: 'Rahul Sharma',
      role: 'Data Scientist @ Amazon',
      image: 'https://i.pravatar.cc/150?img=11',
      isAlumni: true,
      verified: true
    },
    title: 'Hiring SDE Interns for Summer 2027',
    content: "My team at AWS is opening up 3 intern positions for the upcoming summer. We are looking for students strong in Python, SQL, and basic ML concepts. If you have a minimum CGPA of 8.0, drop your resume below and I can put in an internal referral.",
    upvotes: 890,
    comments: 124,
    timestamp: '5 hours ago'
  },
  {
    id: '3',
    channel: 'general',
    author: {
      name: 'Vikram Singh',
      role: 'Student (3rd Year CSE)',
      image: 'https://i.pravatar.cc/150?img=12',
      isAlumni: false,
      verified: false
    },
    title: 'Should I focus on Next.js or stick to basic React?',
    content: "I've built a few projects in plain React and I'm wondering if I should migrate them to Next.js before putting them on my resume. Do recruiters care about Next.js specifically for freshers?",
    upvotes: 45,
    comments: 12,
    timestamp: '1 day ago'
  }
];

export function CommunityForum() {
  const [activeChannel, setActiveChannel] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPosts = MOCK_POSTS.filter(post => {
    const matchesChannel = activeChannel === 'all' || post.channel === activeChannel;
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          post.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesChannel && matchesSearch;
  });

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 h-[calc(100vh-8rem)]">
      
      {/* Left Sidebar - Channels */}
      <div className="w-full lg:w-64 shrink-0 flex flex-col gap-6">
        <Button className="w-full bg-rose-500 hover:bg-rose-600 text-white rounded-xl h-12 shadow-sm font-bold text-base">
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
          {filteredPosts.length > 0 ? (
            filteredPosts.map(post => (
              <Card key={post.id} className="bg-white border-zinc-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                
                {/* Post Author Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10 shadow-sm border border-zinc-100">
                      <AvatarImage src={post.author.image} />
                      <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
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
                      <p className="text-xs text-zinc-500 font-medium">{post.author.role} &bull; {post.timestamp}</p>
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
                    <button className="p-2 text-zinc-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-l-full transition-colors group">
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

    </div>
  );
}
