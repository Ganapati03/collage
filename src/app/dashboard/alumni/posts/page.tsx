"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Briefcase, PenTool } from "lucide-react";

export default function MyPostsPage() {
  const [activeTab, setActiveTab] = useState<'jobs' | 'blogs'>('jobs');
  const [jobs, setJobs] = useState<any[]>([]);
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [jobsRes, blogsRes] = await Promise.all([
          fetch('/api/alumni/jobs'),
          fetch('/api/alumni/blogs')
        ]);
        
        if (jobsRes.ok) {
          const jobsData = await jobsRes.json();
          setJobs(jobsData);
        }
        
        if (blogsRes.ok) {
          const blogsData = await blogsRes.json();
          setBlogs(blogsData);
        }
      } catch (error) {
        console.error("Failed to fetch posts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">My Posts</h1>
          <p className="text-zinc-500 mt-2">Manage the jobs, internships, and blogs you've shared with the community.</p>
        </div>
      </div>

      <div className="flex items-center gap-4 border-b border-zinc-200 pb-px">
        <button 
          onClick={() => setActiveTab('jobs')}
          className={`pb-4 px-2 text-sm font-bold border-b-2 transition-colors ${
            activeTab === 'jobs' ? 'border-rose-500 text-rose-600' : 'border-transparent text-zinc-500 hover:text-zinc-900 hover:border-zinc-300'
          }`}
        >
          Job Opportunities
        </button>
        <button 
          onClick={() => setActiveTab('blogs')}
          className={`pb-4 px-2 text-sm font-bold border-b-2 transition-colors ${
            activeTab === 'blogs' ? 'border-rose-500 text-rose-600' : 'border-transparent text-zinc-500 hover:text-zinc-900 hover:border-zinc-300'
          }`}
        >
          Blogs & Experiences
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeTab === 'jobs' && jobs.length === 0 && (
            <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-zinc-200 border-dashed">
              <Briefcase className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-zinc-900">No jobs posted yet</h3>
              <p className="text-zinc-500 mt-1">Head to the dashboard to share an opportunity.</p>
            </div>
          )}

          {activeTab === 'blogs' && blogs.length === 0 && (
            <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-zinc-200 border-dashed">
              <PenTool className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-zinc-900">No blogs posted yet</h3>
              <p className="text-zinc-500 mt-1">Head to the dashboard to share your experience.</p>
            </div>
          )}

          {activeTab === 'jobs' && jobs.map(job => (
             <Card key={job._id} className="p-6 rounded-2xl border-zinc-200 shadow-sm relative overflow-hidden flex flex-col">
               <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-zinc-900">{job.title}</h3>
                    <p className="text-zinc-500 font-medium mt-1">{job.company} &bull; {job.location}</p>
                  </div>
                  <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border-emerald-200">{job.type}</Badge>
               </div>
               <p className="text-zinc-600 text-sm mb-6 flex-1 line-clamp-3">{job.description}</p>
               <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
                  <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                  <a href={job.link} target="_blank" rel="noreferrer" className="text-rose-600 hover:underline">View Application &rarr;</a>
               </div>
             </Card>
          ))}

          {activeTab === 'blogs' && blogs.map(blog => (
             <Card key={blog._id} className="p-6 rounded-2xl border-zinc-200 shadow-sm relative overflow-hidden flex flex-col">
               <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-bold text-zinc-900 line-clamp-2">{blog.title}</h3>
                  <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-200 ml-4 shrink-0 uppercase tracking-wider text-[10px]">{blog.category}</Badge>
               </div>
               <p className="text-zinc-600 text-sm mb-6 flex-1 line-clamp-3">{blog.content}</p>
               <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
                  <span>Published {new Date(blog.createdAt).toLocaleDateString()}</span>
               </div>
             </Card>
          ))}
        </div>
      )}
    </div>
  );
}
