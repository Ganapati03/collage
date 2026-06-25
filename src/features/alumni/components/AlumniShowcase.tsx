"use client";

import { motion } from "framer-motion";
import { ThumbsUp, MessageSquareText, Share2, MoreHorizontal } from "lucide-react";

const POSTS = [
  {
    id: 1,
    author: {
      name: "Sarah Jenkins",
      role: "Senior Software Engineer at Google",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop"
    },
    type: "Job Opening",
    content: "My team at Google is hiring fresh graduates for the SWE role! If you have a strong grasp of data structures and algorithms, feel free to reach out for a referral. Specifically looking for Atria alumni! 🚀",
    time: "2h ago",
    likes: 124,
    comments: 45
  },
  {
    id: 2,
    author: {
      name: "David Chen",
      role: "Product Manager at Microsoft",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop"
    },
    type: "Interview Experience",
    content: "Just published a detailed blog post on how to crack the PM interview loop. From product sense to execution, I've covered the exact frameworks I used during my transition.",
    time: "5h ago",
    likes: 342,
    comments: 89
  },
  {
    id: 3,
    author: {
      name: "Priya Sharma",
      role: "Data Scientist at Amazon",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop"
    },
    type: "Mentorship Session",
    content: "Hosting a 1:1 resume review session this Saturday for pre-final year students. I have 5 slots open. Drop a comment if you are actively looking for summer internships!",
    time: "1d ago",
    likes: 215,
    comments: 112
  }
];

export const AlumniShowcase = () => {
  return (
    <section id="community" className="py-24 bg-white">
      <div className="container mx-auto px-6 max-w-7xl">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-sm font-bold tracking-widest text-rose-600 uppercase mb-3">
            Community Highlights
          </h2>
          <h3 className="text-3xl md:text-4xl font-extrabold text-zinc-900 tracking-tight">
            What Our Alumni Share
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {POSTS.map((post, idx) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
              className="bg-white rounded-2xl border border-zinc-200 shadow-sm hover:shadow-lg hover:shadow-rose-500/5 transition-all duration-300 overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="p-6 pb-4 flex items-start justify-between border-b border-zinc-100">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-zinc-100">
                    <img src={post.author.image} alt={post.author.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900 text-base leading-tight">
                      {post.author.name}
                    </h4>
                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                      {post.author.role}
                    </p>
                    <p className="text-[10px] text-zinc-400 mt-0.5 uppercase tracking-wider">
                      {post.time} • {post.type}
                    </p>
                  </div>
                </div>
                <button className="text-zinc-400 hover:text-zinc-600 transition-colors">
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 flex-1">
                <p className="text-zinc-600 text-sm leading-relaxed">
                  {post.content}
                </p>
              </div>

              {/* Footer / Engagement */}
              <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between text-zinc-500">
                <div className="flex items-center space-x-6">
                  <button className="flex items-center space-x-2 hover:text-rose-600 transition-colors group">
                    <ThumbsUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                    <span className="text-xs font-semibold">{post.likes}</span>
                  </button>
                  <button className="flex items-center space-x-2 hover:text-rose-600 transition-colors group">
                    <MessageSquareText className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                    <span className="text-xs font-semibold">{post.comments}</span>
                  </button>
                </div>
                <button className="hover:text-rose-600 transition-colors">
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
