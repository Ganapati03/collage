"use client";

import { motion } from "framer-motion";
import { ArrowRight, Users, UserCheck, Share2, BookOpen } from "lucide-react";
import Link from "next/link";

export const AlumniHero = () => {
  return (
    <section className="relative w-full pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden bg-white">
      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-8">
          
          {/* Text Content */}
          <motion.div 
            className="flex-1 text-center lg:text-left"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-block px-4 py-1.5 rounded-full bg-rose-500/10 text-rose-600 font-semibold text-sm mb-6 border border-rose-500/20 shadow-sm"
            >
              Atria Placement Community
            </motion.div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-zinc-900 tracking-tight leading-tight mb-6">
              Connect, Mentor, and <br className="hidden lg:block" />
              Inspire the Next Generation
            </h1>
            
            <p className="text-lg md:text-xl text-zinc-600 leading-relaxed max-w-2xl mx-auto lg:mx-0 mb-10">
              Join a thriving alumni community that helps students through mentorship, career guidance, job referrals, interview experiences, and industry insights. Build meaningful connections while giving back to your institution.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-5">
              <Link 
                href="/auth/alumni/register"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
              >
                Join Alumni Network
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link 
                href="#community"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-zinc-900 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-xl shadow-sm transition-all duration-300"
              >
                Explore Community
              </Link>
            </div>
          </motion.div>

          {/* Visual Area */}
          <motion.div 
            className="flex-1 w-full max-w-lg lg:max-w-none relative"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          >
            <div className="relative aspect-square md:aspect-[4/3] lg:aspect-square w-full rounded-3xl overflow-hidden shadow-2xl bg-white border border-zinc-100 p-2">
              <div className="relative w-full h-full rounded-2xl overflow-hidden bg-zinc-100">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1200&auto=format&fit=crop"
                  alt="Alumni mentoring students"
                  className="w-full h-full object-cover opacity-90"
                />
              </div>

              {/* Floating Stats Cards */}
              <motion.div 
                className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-zinc-100 flex items-center space-x-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-600">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-zinc-900">5000+</p>
                  <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Alumni</p>
                </div>
              </motion.div>

              <motion.div 
                className="absolute top-1/4 -right-6 bg-white p-4 rounded-2xl shadow-xl border border-zinc-100 flex items-center space-x-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8, duration: 0.5 }}
              >
                <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600">
                  <Share2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-zinc-900">500+</p>
                  <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Referrals</p>
                </div>
              </motion.div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
