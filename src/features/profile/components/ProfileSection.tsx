"use client";

import { useState, useEffect, useRef } from 'react';
import { User, Users, Mail, Phone, GitBranch, Network, Camera, Save, MapPin, Building2, Calendar, BookOpen, Loader2, Briefcase, X, FileText, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useRouter } from 'next/navigation';

// Mock API
const mockProfileData = {
    user: {
        name: 'Alex Johnson',
        email: 'alex.j@university.edu',
        role: 'student',
        department: 'CSE',
        year: '3',
        section: 'A',
        bio: 'Passionate computer science student specializing in web development and cloud technologies. Looking for software engineering internship opportunities.',
        phone: '+91 9876543210',
        skills: ['React', 'TypeScript', 'Node.js', 'Python', 'AWS'],
        githubLink: 'https://github.com/alexj',
        linkedinLink: 'https://linkedin.com/in/alexj',
        profilePicture: '',
        resume: ''
    }
};

const api = {
    get: async () => {
        await new Promise(r => setTimeout(r, 600));
        return { data: mockProfileData };
    },
    post: async (url: string, data: any) => {
        await new Promise(r => setTimeout(r, 800));
        return { data: { success: true, url: 'https://mock-url.com/file' } };
    },
    put: async (url: string, data: any) => {
        await new Promise(r => setTimeout(r, 800));
        return { data: { success: true } };
    }
};

interface ProfileSectionProps {
  onBack?: () => void;
}

export function ProfileSection({ onBack }: ProfileSectionProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        role: '',
        department: '',
        year: '',
        section: '',
        bio: '',
        phone: '',
        skills: [] as string[],
        githubLink: '',
        linkedinLink: '',
        profilePicture: '',
        resume: ''
    });

    const [formData, setFormData] = useState({ ...profile });
    const [newSkill, setNewSkill] = useState('');
    const [uploadingResume, setUploadingResume] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const profileRes = await api.get();
            const userData = profileRes.data.user;
            
            const fetchedProfile = {
                name: userData.name || '',
                email: userData.email || '',
                role: userData.role || '',
                department: userData.department || '',
                year: userData.year || '',
                section: userData.section || '',
                bio: userData.bio || '',
                phone: userData.phone || '',
                skills: userData.skills || [],
                githubLink: userData.githubLink || '',
                linkedinLink: userData.linkedinLink || '',
                profilePicture: userData.profilePicture || '',
                resume: userData.resume || ''
            };
            
            setProfile(fetchedProfile);
            setFormData(fetchedProfile);
        } catch (error) {
            console.error("Failed to fetch profile", error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAddSkill = () => {
        if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
            setFormData(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
            setNewSkill('');
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        setFormData(prev => ({ 
            ...prev, 
            skills: prev.skills.filter(skill => skill !== skillToRemove) 
        }));
    };

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            try {
                const formDataPayload = new FormData();
                formDataPayload.append('image', file);
                
                const res = await api.post('/upload/profile-picture', formDataPayload);
                if (res.data.success) {
                     setFormData(prev => ({ ...prev, profilePicture: res.data.url }));
                }
            } catch (error) {
                console.error('Failed to upload image:', error);
                alert('Failed to upload profile picture');
            }
        }
    };

    const handleResumeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setUploadingResume(true);
            try {
                const formDataPayload = new FormData();
                formDataPayload.append('resume', file);
                
                const res = await api.post('/upload/resume', formDataPayload);
                if (res.data.success) {
                     setFormData(prev => ({ ...prev, resume: res.data.url }));
                     alert('Resume uploaded successfully!');
                }
            } catch (error: any) {
                console.error('Failed to upload resume:', error);
                alert('Failed to upload resume');
            } finally {
                setUploadingResume(false);
            }
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.put('/student/profile', formData);
            setProfile(prev => ({ ...prev, ...formData }));
            alert('Profile Updated Successfully!');
        } catch (error) {
            console.error("Failed to update profile", error);
            alert('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            router.back();
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
                <p className="text-zinc-500 font-medium">Loading Profile...</p>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="max-w-5xl mx-auto space-y-6">
                
                {/* Header */}
                <Card className="bg-white border-zinc-200 p-6 rounded-2xl shadow-sm">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 shrink-0" 
                                onClick={handleBack}
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                            <div>
                                <h1 className="text-2xl font-bold text-zinc-900">My Profile</h1>
                                <p className="text-sm text-zinc-500">Manage your personal and professional details</p>
                            </div>
                        </div>
                        <Button onClick={handleSave} disabled={saving} className="bg-rose-500 hover:bg-rose-600 text-white shadow-sm font-semibold px-6 rounded-xl w-full sm:w-auto">
                            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                            Save Changes
                        </Button>
                    </div>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
                    {/* Left Sidebar: Avatar & Quick Stats */}
                    <div className="lg:col-span-4 space-y-6">
                        <Card className="bg-white border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
                            <div className="h-32 bg-gradient-to-br from-rose-400 to-rose-600" />
                            <CardContent className="relative z-10 pt-0 flex flex-col items-center text-center -mt-16 pb-8">
                                <div className="relative group mb-4">
                                    <Avatar className="w-32 h-32 border-4 border-white shadow-lg">
                                        <AvatarImage src={formData.profilePicture} className="object-cover" />
                                        <AvatarFallback className="bg-zinc-100 text-4xl text-zinc-400 font-bold">
                                            {formData.name.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div 
                                        className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-4 border-transparent backdrop-blur-sm"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <Camera className="h-8 w-8 text-white" />
                                    </div>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                    />
                                </div>
                                
                                <h2 className="text-xl font-bold text-zinc-900">{profile.name}</h2>
                                <p className="text-zinc-500 text-sm mb-6">{profile.email}</p>

                                <div className="w-full space-y-5 border-t border-zinc-100 pt-6 text-left">
                                     <div className="space-y-1.5">
                                        <Label className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Department</Label>
                                         <select 
                                            name="department"
                                            value={formData.department}
                                            onChange={handleInputChange}
                                            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 text-zinc-900 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none transition-all font-medium"
                                         >
                                            <option value="">Select Dept</option>
                                            <option value="CSE">Computer Science</option>
                                            <option value="ECE">Electronics & Communication</option>
                                            <option value="EEE">Electrical & Electronics</option>
                                            <option value="MECH">Mechanical</option>
                                            <option value="CIVIL">Civil</option>
                                            <option value="IT">Information Technology</option>
                                         </select>
                                     </div>

                                    <div className="grid grid-cols-2 gap-4">
                                         <div className="space-y-1.5">
                                            <Label className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Year</Label>
                                            <select 
                                                name="year"
                                                value={formData.year}
                                                onChange={handleInputChange}
                                                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 text-zinc-900 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none transition-all font-medium"
                                            >
                                                <option value="1">1</option>
                                                <option value="2">2</option>
                                                <option value="3">3</option>
                                                <option value="4">4</option>
                                            </select>
                                         </div>
                                         <div className="space-y-1.5">
                                            <Label className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Section</Label>
                                             <select 
                                                name="section"
                                                value={formData.section}
                                                onChange={handleInputChange}
                                                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 text-zinc-900 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none transition-all font-medium"
                                            >
                                                <option value="A">A</option>
                                                <option value="B">B</option>
                                                <option value="C">C</option>
                                            </select>
                                         </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Content: Forms */}
                    <div className="lg:col-span-8 space-y-6">
                        
                        {/* Personal Details */}
                        <Card className="bg-white border-zinc-200 rounded-2xl shadow-sm">
                            <CardHeader className="border-b border-zinc-100 pb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center">
                                        <User className="w-5 h-5 text-rose-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg text-zinc-900">Personal Information</CardTitle>
                                        <p className="text-xs text-zinc-500 font-medium">Update your basic details</p>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="name" className="text-zinc-700 font-medium">Full Name</Label>
                                        <Input 
                                            id="name" 
                                            name="name" 
                                            value={formData.name} 
                                            onChange={handleInputChange}
                                            className="bg-zinc-50 border-zinc-200 focus-visible:ring-rose-500 rounded-xl" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone" className="text-zinc-700 font-medium">Phone Number</Label>
                                        <Input 
                                            id="phone" 
                                            name="phone"
                                            placeholder="+91 9876543210" 
                                            value={formData.phone} 
                                            onChange={handleInputChange}
                                            className="bg-zinc-50 border-zinc-200 focus-visible:ring-rose-500 rounded-xl" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="bio" className="text-zinc-700 font-medium">Bio</Label>
                                    <Textarea 
                                        id="bio" 
                                        name="bio"
                                        placeholder="Tell us a bit about yourself..."
                                        value={formData.bio} 
                                        onChange={handleInputChange}
                                        className="bg-zinc-50 border-zinc-200 min-h-[120px] focus-visible:ring-rose-500 rounded-xl resize-none" 
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Resume Section */}
                        <Card className="bg-white border-zinc-200 rounded-2xl shadow-sm">
                            <CardHeader className="border-b border-zinc-100 pb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                                        <FileText className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg text-zinc-900">Resume</CardTitle>
                                        <p className="text-xs text-zinc-500 font-medium">Upload your latest resume for ATS scanning</p>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                <div className="flex flex-col gap-4">
                                    {formData.resume ? (
                                        <div className="flex items-center justify-between p-5 bg-zinc-50 border border-zinc-200 rounded-xl">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-zinc-100">
                                                    <FileText className="w-6 h-6 text-blue-500" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-zinc-900">Current Resume.pdf</p>
                                                    <a 
                                                        href={formData.resume} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="text-xs text-blue-600 font-medium hover:underline flex items-center gap-1 mt-0.5"
                                                    >
                                                        View Document
                                                    </a>
                                                </div>
                                            </div>
                                            <Button 
                                                variant="outline" 
                                                size="sm"
                                                onClick={() => document.getElementById('resume-upload')?.click()}
                                                className="border-zinc-200 text-zinc-700 hover:bg-zinc-100 rounded-lg font-semibold"
                                            >
                                                Replace File
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="text-center p-10 border-2 border-dashed border-zinc-200 hover:border-rose-400 hover:bg-rose-50/50 transition-colors rounded-xl cursor-pointer" onClick={() => document.getElementById('resume-upload')?.click()}>
                                            <div className="flex justify-center mb-4">
                                                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center">
                                                    <FileText className="w-8 h-8 text-blue-500" />
                                                </div>
                                            </div>
                                            <h3 className="text-lg font-bold text-zinc-900 mb-1">Upload your Resume</h3>
                                            <p className="text-sm text-zinc-500 font-medium mb-6">PDF, DOC, DOCX up to 5MB</p>
                                            <Button 
                                                className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl px-8"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    document.getElementById('resume-upload')?.click();
                                                }}
                                            >
                                                Browse Files
                                            </Button>
                                        </div>
                                    )}
                                    
                                    <input 
                                        id="resume-upload"
                                        type="file" 
                                        className="hidden" 
                                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                        onChange={handleResumeUpload}
                                    />
                                    {uploadingResume && (
                                        <div className="flex items-center gap-2 text-sm text-rose-600 font-medium justify-center">
                                            <Loader2 className="h-4 w-4 animate-spin text-rose-600" />
                                            Uploading resume securely...
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Professional & Skills */}
                        <Card className="bg-white border-zinc-200 rounded-2xl shadow-sm">
                             <CardHeader className="border-b border-zinc-100 pb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                                        <Briefcase className="w-5 h-5 text-amber-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg text-zinc-900">Professional Links & Skills</CardTitle>
                                        <p className="text-xs text-zinc-500 font-medium">Add your portfolio and technical expertise</p>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-zinc-700 font-medium flex items-center gap-2">
                                            <GitBranch className="w-4 h-4" /> GitHub Profile
                                        </Label>
                                        <Input 
                                            name="githubLink"
                                            placeholder="https://github.com/username" 
                                            value={formData.githubLink} 
                                            onChange={handleInputChange}
                                            className="bg-zinc-50 border-zinc-200 focus-visible:ring-rose-500 rounded-xl" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-zinc-700 font-medium flex items-center gap-2">
                                            <Network className="w-4 h-4 text-blue-600" /> LinkedIn Profile
                                        </Label>
                                        <Input 
                                            name="linkedinLink"
                                            placeholder="https://linkedin.com/in/username" 
                                            value={formData.linkedinLink} 
                                            onChange={handleInputChange}
                                            className="bg-zinc-50 border-zinc-200 focus-visible:ring-rose-500 rounded-xl" 
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-zinc-100">
                                    <Label className="text-zinc-700 font-medium">Skills & Expertise</Label>
                                    <div className="flex gap-3">
                                        <Input 
                                            placeholder="Add a skill (e.g. React, Python)" 
                                            value={newSkill}
                                            onChange={(e) => setNewSkill(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                                            className="bg-zinc-50 border-zinc-200 focus-visible:ring-rose-500 rounded-xl flex-1" 
                                        />
                                        <Button onClick={handleAddSkill} className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl px-6">Add</Button>
                                    </div>
                                    <div className="flex flex-wrap gap-2 min-h-[60px] p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                                        {formData.skills.length === 0 && (
                                            <span className="text-zinc-500 text-sm font-medium w-full text-center mt-2">No skills added yet.</span>
                                        )}
                                        {formData.skills.map((skill, index) => (
                                            <Badge key={index} className="bg-white text-zinc-700 border border-zinc-200 hover:bg-zinc-100 px-3 py-1.5 flex items-center gap-2 shadow-sm font-semibold text-sm">
                                                {skill}
                                                <button onClick={() => handleRemoveSkill(skill)} className="hover:text-rose-500 transition-colors bg-zinc-100 rounded-full p-0.5">
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
