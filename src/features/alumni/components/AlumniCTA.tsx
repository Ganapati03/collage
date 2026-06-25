"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ShieldCheck, CheckCircle2, TrendingUp } from "lucide-react";

export const AlumniCTA = () => {
  return (
    <section className="relative py-24 md:py-32 bg-white overflow-hidden border-t border-zinc-100">
      <div className="container mx-auto px-6 max-w-5xl relative z-10 text-center">
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-8"
        >
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            Help Shape <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-900 to-rose-600">
              Future Careers
            </span>
          </h2>

          <p className="text-lg md:text-xl text-zinc-600 leading-relaxed max-w-2xl mx-auto">
            Your experience can inspire students, create opportunities, and contribute to the success of future professionals. Join our exclusive network today.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-5 pt-4">
            <Link 
              href="/auth/alumni/register"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
            >
              Become a Mentor
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link 
              href="/auth/alumni/login"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-zinc-900 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-xl shadow-sm transition-all duration-300"
            >
              Join Alumni Network
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="pt-16 mt-16 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-center space-y-6 sm:space-y-0 sm:space-x-12">
            <div className="flex items-center space-x-2 text-zinc-600">
              <ShieldCheck className="w-5 h-5 text-rose-500" />
              <span className="text-sm font-medium tracking-wide">Verified Alumni</span>
            </div>
            <div className="flex items-center space-x-2 text-zinc-600">
              <CheckCircle2 className="w-5 h-5 text-rose-500" />
              <span className="text-sm font-medium tracking-wide">Trusted Community</span>
            </div>
            <div className="flex items-center space-x-2 text-zinc-600">
              <TrendingUp className="w-5 h-5 text-rose-500" />
              <span className="text-sm font-medium tracking-wide">Career Impact</span>
            </div>
          </div>

        </motion.div>

      </div>
    </section>
  );
};
