import Link from "next/link";
import { ArrowRight, Calendar, User } from "lucide-react";

const BLOG_POSTS = [
  {
    id: 1,
    title: "How to Ace Your Technical Interviews at Top Tech Companies",
    excerpt: "Master the art of problem-solving and algorithmic thinking with our comprehensive guide to FAANG interviews.",
    author: "Placement Cell",
    date: "Oct 12, 2026",
    category: "Interview Prep",
    imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 2,
    title: "Alumni Spotlight: Journey from Atria to Google",
    excerpt: "Discover how one of our brightest alumni navigated the placement process to land a dream role as a Software Engineer.",
    author: "Alumni Network",
    date: "Oct 08, 2026",
    category: "Success Stories",
    imageUrl: "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 3,
    title: "The Ultimate Guide to Building a Standout Resume",
    excerpt: "Learn the crucial resume tweaks and keywords that get your profile past ATS filters and into recruiters' hands.",
    author: "Career Services",
    date: "Oct 01, 2026",
    category: "Career Advice",
    imageUrl: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?q=80&w=800&auto=format&fit=crop",
  },
];

export const BlogSection = () => {
  return (
    <section id="blogs" className="py-24 bg-zinc-50 dark:bg-zinc-950/30 relative overflow-hidden">
      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
          <div className="max-w-2xl">
            <h2 className="text-sm font-semibold text-rose-600 tracking-wider uppercase mb-3">Our Blog</h2>
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
              Latest Insights & Stories
            </h3>
          </div>
          <div className="mt-6 md:mt-0">
            <Link 
              href="/blogs" 
              className="inline-flex items-center justify-center text-sm font-medium text-foreground hover:text-rose-600 transition-colors group"
            >
              View all posts
              <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {BLOG_POSTS.map((post) => (
            <article 
              key={post.id} 
              className="group flex flex-col bg-background rounded-2xl border border-border overflow-hidden hover:shadow-2xl hover:shadow-rose-500/5 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="relative h-56 w-full overflow-hidden bg-muted">
                {/* Standard img tag avoids Next.js unconfigured remote host errors */}
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-zinc-900 backdrop-blur-sm shadow-sm">
                    {post.category}
                  </span>
                </div>
              </div>
              
              <div className="flex flex-col flex-1 p-6 md:p-8">
                <div className="flex items-center text-xs text-muted-foreground mb-4 space-x-4">
                  <span className="flex items-center">
                    <Calendar className="mr-1.5 h-3.5 w-3.5" />
                    {post.date}
                  </span>
                  <span className="flex items-center">
                    <User className="mr-1.5 h-3.5 w-3.5" />
                    {post.author}
                  </span>
                </div>
                
                <h4 className="text-xl font-bold text-foreground mb-3 line-clamp-2 group-hover:text-rose-600 transition-colors">
                  <Link href={`#blogs`}>
                    <span className="absolute inset-0" />
                    {post.title}
                  </Link>
                </h4>
                
                <p className="text-muted-foreground text-sm leading-relaxed mb-6 line-clamp-3">
                  {post.excerpt}
                </p>
                
                <div className="mt-auto pt-6 border-t border-border flex items-center text-sm font-semibold text-foreground group-hover:text-rose-600 transition-colors">
                  Read article
                  <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
