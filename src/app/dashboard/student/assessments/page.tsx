"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Clock, Briefcase, ChevronRight, FileText } from "lucide-react";

export default function AssessmentsPage() {
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const res = await fetch("/api/mock-tests");
        const data = await res.json();
        if (data.tests) {
          setTests(data.tests);
        }
      } catch (e) {
        console.error("Failed to fetch tests", e);
      } finally {
        setLoading(false);
      }
    };
    fetchTests();
  }, []);

  return (
    <div className="relative">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-indigo-50/50 to-transparent -z-10 pointer-events-none" />
        
      <div className="max-w-5xl mx-auto space-y-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20 pointer-events-none" />
            <div className="relative z-10">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Mock Assessments</h1>
              <p className="text-slate-500 mt-2 text-base">Challenge yourself with company-specific mock tests and simulate real exam environments.</p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-32">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
            </div>
          ) : tests.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900">No mock tests available</h3>
              <p className="text-slate-500 mt-2">Check back later for new assessments.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {tests.map((test) => (
                <div key={test._id} className="bg-white p-7 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300 group flex flex-col hover:-translate-y-1">
                  <div className="flex justify-between items-start mb-5">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-blue-50 text-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm">
                      <FileText className="w-6 h-6" />
                    </div>
                    {test.company && (
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold uppercase tracking-wide group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                        {test.company}
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">{test.title}</h3>
                  <p className="text-slate-500 text-sm mb-6 flex-1 leading-relaxed">
                    {test.description}
                  </p>
                  
                  <div className="flex items-center gap-4 text-sm font-medium text-slate-600 mb-6 bg-slate-50 py-2 px-3 rounded-lg w-fit">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-500" />
                      {test.duration} minutes
                    </div>
                  </div>

                  <Link 
                    href={`/dashboard/student/assessments/${test._id}`}
                    className="flex items-center justify-center w-full py-3 bg-slate-900 text-white rounded-xl font-semibold hover:bg-indigo-600 hover:shadow-md hover:shadow-indigo-500/20 transition-all duration-200"
                  >
                    Start Assessment
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
    </div>
  );
}
