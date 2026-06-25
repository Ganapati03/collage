"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { OfficerHeader } from "@/features/dashboard/officer/components/OfficerHeader";
import { FileText, Clock, Trash2, Plus, Users, Building2 } from "lucide-react";

export default function OfficerAssessmentsPage() {
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTests = async () => {
    setLoading(true);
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

  useEffect(() => {
    fetchTests();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this exam?")) return;
    try {
      const res = await fetch(`/api/mock-tests/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchTests();
      }
    } catch (e) {
      console.error("Failed to delete", e);
    }
  };

  return (
    <div className="relative">
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-indigo-50/50 to-transparent -z-10 pointer-events-none" />
        
      <div className="max-w-6xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20 pointer-events-none" />
          <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manage Exams</h1>
            <p className="text-slate-500 mt-2 text-base">Create and manage comprehensive mock exams including multiple-choice and coding sections.</p>
          </div>
          <Link 
            href="/dashboard/officer/assessments/create"
            className="relative z-10 flex items-center px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Exam
          </Link>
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
            <h3 className="text-xl font-semibold text-slate-900">No exams created</h3>
            <p className="text-slate-500 mt-2">Click "Create Exam" to build your first assessment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.map((test) => (
              <div key={test._id} className="bg-white p-7 rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col">
                <div className="flex justify-between items-start mb-5">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-blue-50 text-indigo-600 rounded-xl flex items-center justify-center shadow-sm">
                    <FileText className="w-6 h-6" />
                  </div>
                  <button 
                    onClick={() => handleDelete(test._id)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                
                <h3 className="text-xl font-bold text-slate-900 mb-2 truncate">{test.title}</h3>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {test.company && (
                    <span className="inline-flex items-center px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-semibold">
                      <Building2 className="w-3 h-3 mr-1" />
                      {test.company}
                    </span>
                  )}
                  <span className="inline-flex items-center px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-md text-xs font-semibold">
                    <Clock className="w-3 h-3 mr-1" />
                    {test.duration}m
                  </span>
                </div>

                <p className="text-slate-500 text-sm mb-6 flex-1 line-clamp-2">
                  {test.description}
                </p>

                <div className="pt-4 border-t border-slate-100 mt-auto flex items-center justify-between text-sm text-slate-500">
                  <span className="flex items-center">
                    <Users className="w-4 h-4 mr-1.5" />
                    Student Access
                  </span>
                  <span className="font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-xs">Active</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
