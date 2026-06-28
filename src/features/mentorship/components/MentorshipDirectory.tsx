"use client";

import { useState, useEffect } from 'react';
import { Search, Filter, Star, Clock, Calendar, Briefcase, Building2, ExternalLink, X, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export function MentorshipDirectory() {
  const [mentors, setMentors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('All');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<any | null>(null);
  const [bookingStep, setBookingStep] = useState<1 | 2>(1);
  
  // Booking Form State
  const [selectedTopic, setSelectedTopic] = useState('Resume Review');
  const [bookingMessage, setBookingMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const companies = ['All', 'Google', 'Amazon', 'Microsoft', 'Uber']; // Ideally dynamic

  useEffect(() => {
    fetchMentors();
  }, []);

  const fetchMentors = async () => {
    try {
      const res = await fetch('/api/mentorship/alumni');
      if (res.ok) {
        const data = await res.json();
        setMentors(data);
      }
    } catch (error) {
      console.error('Failed to fetch mentors', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMentors = mentors.filter(mentor => {
    const matchesSearch = mentor.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          mentor.role?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCompany = selectedCompany === 'All' || mentor.company === selectedCompany;
    return matchesSearch && matchesCompany;
  });

  const openBookingModal = (mentor: any) => {
    setSelectedMentor(mentor);
    setBookingStep(1);
    setSelectedTopic('Resume Review');
    setBookingMessage('');
    setBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setBookingModalOpen(false);
    setTimeout(() => setSelectedMentor(null), 300);
  };

  const handleBookSession = async () => {
    if (!selectedMentor) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/mentorship/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alumniId: selectedMentor.userId,
          topic: selectedTopic,
          message: bookingMessage
        })
      });
      if (res.ok) {
        setBookingStep(2);
      } else {
        alert('Failed to send request');
      }
    } catch (error) {
      console.error(error);
      alert('Error sending request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header & Search */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-zinc-200 shadow-sm">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold text-zinc-900">Alumni Mentorship</h1>
          <p className="text-zinc-500 mt-2 text-lg">Connect with alumni working at top companies for 1-on-1 guidance, resume reviews, and mock interviews.</p>
        </div>

        <div className="mt-8 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <Input 
              placeholder="Search by name, role, or skills..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-14 bg-zinc-50 border-zinc-200 rounded-2xl text-base focus-visible:ring-rose-500"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
            {companies.map(company => (
              <button
                key={company}
                onClick={() => setSelectedCompany(company)}
                className={`px-6 h-14 rounded-2xl font-semibold whitespace-nowrap transition-all ${
                  selectedCompany === company 
                    ? 'bg-zinc-900 text-white shadow-md' 
                    : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {company}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredMentors.map(mentor => (
          <Card key={mentor.id} className="bg-white border-zinc-200 rounded-3xl overflow-hidden hover:shadow-lg transition-all group hover:border-rose-200">
            <CardHeader className="p-6 pb-4">
              <div className="flex justify-between items-start">
                <Avatar className="w-16 h-16 border border-zinc-100 shadow-sm">
                  <AvatarImage src={mentor.image} />
                  <AvatarFallback className="bg-rose-100 text-rose-700 font-bold">{mentor.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <Badge variant="secondary" className={`font-semibold px-3 py-1 ${mentor.available ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-zinc-100 text-zinc-600 border-zinc-200'}`}>
                  {mentor.available ? 'Available' : 'Busy'}
                </Badge>
              </div>
              <div className="mt-4">
                <h3 className="text-xl font-bold text-zinc-900">{mentor.name}</h3>
                <p className="text-zinc-600 font-medium flex items-center gap-1.5 mt-1">
                  <Briefcase className="w-4 h-4 text-zinc-400" />
                  {mentor.role}
                </p>
                <p className="text-zinc-500 text-sm flex items-center gap-1.5 mt-1">
                  <Building2 className="w-4 h-4 text-zinc-400" />
                  {mentor.company} &bull; Class of {mentor.graduationYear}
                </p>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <div className="flex flex-wrap gap-2 mb-4">
                {mentor.skills?.map((skill: string) => (
                  <span key={skill} className="px-2.5 py-1 bg-zinc-50 border border-zinc-200 text-zinc-600 text-xs font-semibold rounded-lg">
                    {skill}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-1 text-sm font-bold text-zinc-900">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                {mentor.rating} <span className="text-zinc-400 font-medium ml-1">({mentor.reviews} reviews)</span>
              </div>
            </CardContent>
            <CardFooter className="p-6 pt-0">
              <Button 
                onClick={() => openBookingModal(mentor)}
                disabled={!mentor.available}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white rounded-xl h-12 font-bold shadow-sm"
              >
                {mentor.available ? 'Request Session' : 'Currently Unavailable'}
              </Button>
            </CardFooter>
          </Card>
        ))}
        {filteredMentors.length === 0 && (
            <div className="col-span-full text-center py-20 text-zinc-500 font-medium">
                No mentors found.
            </div>
        )}
      </div>
      )}

      {/* Booking Modal Overlay */}
      {bookingModalOpen && selectedMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-zinc-100">
              <h3 className="text-xl font-bold text-zinc-900">
                {bookingStep === 1 ? 'Book a Session' : 'Request Sent!'}
              </h3>
              <button onClick={closeBookingModal} className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {bookingStep === 1 ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-4 p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                     <Avatar className="w-12 h-12 border border-white shadow-sm">
                        <AvatarImage src={selectedMentor.image} />
                        <AvatarFallback>{selectedMentor.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-bold text-zinc-900">Session with {selectedMentor.name}</p>
                        <p className="text-sm text-zinc-500">{selectedMentor.role} at {selectedMentor.company}</p>
                      </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-zinc-700 font-bold">What do you need help with?</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {['Resume Review', 'Mock Interview', 'Career Advice', 'Referral'].map((topic) => (
                        <label key={topic} className="flex items-center gap-2 p-3 border border-zinc-200 rounded-xl cursor-pointer hover:bg-zinc-50 has-[:checked]:border-rose-500 has-[:checked]:bg-rose-50 transition-all">
                          <input 
                            type="radio" 
                            name="topic" 
                            className="accent-rose-500" 
                            checked={selectedTopic === topic}
                            onChange={() => setSelectedTopic(topic)}
                           />
                          <span className="text-sm font-semibold text-zinc-700">{topic}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-zinc-700 font-bold">Add a note for the mentor</Label>
                    <Textarea 
                      placeholder="Hi! I'm applying for frontend roles and would love your feedback on my resume..." 
                      className="resize-none min-h-[100px] rounded-xl bg-zinc-50 border-zinc-200 focus-visible:ring-rose-500"
                      value={bookingMessage}
                      onChange={(e) => setBookingMessage(e.target.value)}
                    />
                  </div>

                  <Button 
                    onClick={handleBookSession} 
                    disabled={submitting || !bookingMessage}
                    className="w-full bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl h-12 font-bold text-base"
                  >
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send Request'}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-2">
                    <CheckCircle className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h4 className="text-2xl font-bold text-zinc-900">Request Submitted</h4>
                  <p className="text-zinc-500 max-w-sm">
                    We've notified {selectedMentor.name}. You'll receive an email with calendar invite details once they approve your request.
                  </p>
                  <Button onClick={closeBookingModal} className="mt-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 rounded-xl px-8 font-bold">
                    Close
                  </Button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
