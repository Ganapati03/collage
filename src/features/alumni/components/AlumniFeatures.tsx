"use client";

import { motion } from "framer-motion";
import { GraduationCap, Briefcase, TrendingUp, MessageSquare } from "lucide-react";

const FEATURES = [
  {
    title: "Career Mentorship",
    description: "Guide students with career planning, skill development, and professional growth.",
    icon: GraduationCap,
    bgLight: "bg-rose-500/10",
    iconColor: "text-rose-600"
  },
  {
    title: "Job Referrals",
    description: "Share hiring opportunities and help students access internships and full-time roles.",
    icon: Briefcase,
    bgLight: "bg-rose-500/10",
    iconColor: "text-rose-600"
  },
  {
    title: "Industry Insights",
    description: "Publish blogs, technology trends, and professional experiences.",
    icon: TrendingUp,
    bgLight: "bg-rose-500/10",
    iconColor: "text-rose-600"
  },
  {
    title: "Interview Experiences",
    description: "Share hiring processes, preparation strategies, and interview success stories.",
    icon: MessageSquare,
    bgLight: "bg-rose-500/10",
    iconColor: "text-rose-600"
  }
];

export const AlumniFeatures = () => {
  return (
    <section className="py-24 bg-white border-y border-zinc-100 relative overflow-hidden">
      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-sm font-bold tracking-widest text-rose-600 uppercase mb-3">
            How Alumni Contribute
          </h2>
          <h3 className="text-3xl md:text-4xl font-extrabold text-zinc-900 tracking-tight">
            Make a Meaningful Impact
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {FEATURES.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="group relative p-8 rounded-3xl border border-zinc-100 bg-white shadow-sm hover:shadow-xl hover:shadow-rose-500/5 transition-all duration-300 overflow-hidden"
            >
              <div className="relative z-10 flex items-start space-x-6">
                <div className={`shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center ${feature.bgLight} transition-colors duration-300`}>
                  <feature.icon className={`w-8 h-8 ${feature.iconColor}`} />
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-zinc-900 mb-3 group-hover:text-rose-600 transition-colors">
                    {feature.title}
                  </h4>
                  <p className="text-zinc-600 leading-relaxed text-lg">
                    {feature.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
