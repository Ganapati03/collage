"use client";

import { useState, useEffect } from "react";
import { Users, Mail, Clock, Search, MoreVertical, BookOpen, MapPin, Send, Briefcase } from "lucide-react";
import { SendEmailModal } from "@/components/ui/SendEmailModal";

export default function StudentManagementPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<{ email: string, name: string }[]>([]);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await fetch("/api/officer/students");
        const data = await res.json();
        if (data.students) {
          setStudents(data.students);
        }
      } catch (e) {
        console.error("Failed to fetch students", e);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(student => 
    (student.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) || 
    (student.email?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
    (student.profile?.department?.toLowerCase() || "").includes(searchQuery.toLowerCase())
  );

  const toggleSelectAll = () => {
    if (selectedStudentIds.length === filteredStudents.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(filteredStudents.map(s => s._id));
    }
  };

  const toggleSelectStudent = (id: string) => {
    if (selectedStudentIds.includes(id)) {
      setSelectedStudentIds(prev => prev.filter(sId => sId !== id));
    } else {
      setSelectedStudentIds(prev => [...prev, id]);
    }
  };

  const handleBulkEmail = () => {
    const recipients = students
      .filter(s => selectedStudentIds.includes(s._id) && s.email)
      .map(s => ({ email: s.email, name: s.name || 'Student' }));
    
    if (recipients.length > 0) {
      setSelectedUsers(recipients);
      setEmailModalOpen(true);
    }
  };

  return (
    <div className="relative pb-24">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-rose-50/50 to-transparent -z-10 pointer-events-none" />
      
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-rose-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20 pointer-events-none" />
          <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Student Database</h1>
            <p className="text-slate-500 mt-2 text-base">View and manage all students registered for placements.</p>
          </div>
          
          <div className="relative z-10 w-full md:w-72">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-rose-500 focus:border-rose-500 sm:text-sm transition-all"
              />
            </div>
          </div>
        </div>

        {selectedStudentIds.length > 0 && (
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-center justify-between sticky top-4 z-20 shadow-sm animate-in slide-in-from-top-4">
            <div className="flex items-center gap-3 text-rose-900 font-medium">
              <div className="w-8 h-8 bg-rose-200 text-rose-700 rounded-full flex items-center justify-center font-bold">
                {selectedStudentIds.length}
              </div>
              Students Selected
            </div>
            <button
              onClick={handleBulkEmail}
              className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium transition-colors flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send Bulk Email
            </button>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mr-4">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Students</p>
              <h3 className="text-2xl font-bold text-slate-900">{students.length}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mr-4">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Placed</p>
              <h3 className="text-2xl font-bold text-slate-900">
                {students.filter(s => s.profile?.placementStatus === 'placed').length}
              </h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mr-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Top Skills</p>
              <h3 className="text-2xl font-bold text-slate-900">--</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mr-4">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Locations</p>
              <h3 className="text-2xl font-bold text-slate-900">--</h3>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="py-4 px-6 text-xs font-semibold text-slate-500 w-12">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
                      checked={filteredStudents.length > 0 && selectedStudentIds.length === filteredStudents.length}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Student Name</th>
                  <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
                  <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Department</th>
                  <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-20 text-center">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-rose-600"></div>
                      <p className="mt-2 text-sm text-slate-500">Loading students...</p>
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-20 text-center text-slate-500">
                      <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-lg font-medium text-slate-900">No students found</p>
                      <p className="text-sm">Try adjusting your search query.</p>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student._id} className={`hover:bg-slate-50/50 transition-colors group ${selectedStudentIds.includes(student._id) ? 'bg-rose-50/30' : ''}`}>
                      <td className="py-4 px-6">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
                          checked={selectedStudentIds.includes(student._id)}
                          onChange={() => toggleSelectStudent(student._id)}
                        />
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-700">
                            {(student.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-semibold text-slate-900 group-hover:text-rose-600 transition-colors">
                              {student.name || "Unknown User"}
                            </div>
                            <div className="text-sm text-slate-500">ID: {student._id.slice(-6)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center text-sm text-slate-600">
                          <Mail className="w-4 h-4 mr-2 text-slate-400" />
                          {student.email}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col text-sm text-slate-600">
                          <span className="font-medium text-slate-800">{student.profile?.department || 'N/A'}</span>
                          <span className="text-xs text-slate-400">{student.profile?.year || 'Unknown Year'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {student.profile?.placementStatus === 'placed' ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                            Placed
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                            Unplaced
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => {
                              setSelectedUsers([{ email: student.email, name: student.name || 'Student' }]);
                              setEmailModalOpen(true);
                            }}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Send Email"
                          >
                            <Send className="w-5 h-5" />
                          </button>
                          <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                            <MoreVertical className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        
      </div>

      {selectedUsers.length > 0 && (
        <SendEmailModal
          isOpen={emailModalOpen}
          onClose={() => {
            setEmailModalOpen(false);
            setTimeout(() => {
              setSelectedUsers([]);
              setSelectedStudentIds([]);
            }, 300);
          }}
          recipients={selectedUsers}
        />
      )}
    </div>
  );
}