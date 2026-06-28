"use client";

import { useState, useEffect, useRef } from 'react';
import { User, Users, Mail, Phone, GitBranch, Network, Camera, Save, Building2, Calendar, BookOpen, Loader2, Briefcase, X, GraduationCap, ArrowLeft, HeartHandshake } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useRouter } from 'next/navigation';

interface AlumniProfileSectionProps {
  onBack?: () => void;
}

export function AlumniProfileSection({ onBack }: AlumniProfileSectionProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        role: '',
        department: '',
        graduationYear: '',
        bio: '',
        phone: '',
        currentCompany: '',
        jobTitle: '',
        yearsOfExperience: '',
        skills: [] as string[],
        githubLink: '',
        linkedinLink: '',
        profilePicture: '',
        availableForMentorship: false
    });

    const [formData, setFormData] = useState({ ...profile });
    const [newSkill, setNewSkill] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await fetch('/api/alumni/profile');
            if (res.ok) {
                const data = await res.json();
                const userData = data.user;
                
                const fetchedProfile = {
                    name: userData.name || '',
                    email: userData.email || '',
                    role: userData.role || '',
                    department: userData.department || '',
                    graduationYear: userData.graduationYear || '',
                    bio: userData.bio || '',
                    phone: userData.phone || '',
                    currentCompany: userData.currentCompany || '',
                    jobTitle: userData.jobTitle || '',
                    yearsOfExperience: userData.yearsOfExperience || '',
                    skills: userData.skills || [],
                    githubLink: userData.githubLink || '',
                    linkedinLink: userData.linkedinLink || '',
                    profilePicture: userData.profilePicture || '',
                    availableForMentorship: userData.availableForMentorship || false
                };
                
                setProfile(fetchedProfile);
                setFormData(fetchedProfile);
            }
        } catch (error) {
            console.error("Failed to fetch profile", error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target as HTMLInputElement;
        const checked = (e.target as HTMLInputElement).checked;
        
        setFormData(prev => ({ 
            ...prev, 
            [name]: type === 'checkbox' ? checked : value 
        }));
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
                const uploadData = new FormData();
                uploadData.append('image', file);
                
                const res = await fetch('/api/upload/profile-picture', {
                    method: 'POST',
                    body: uploadData
                });
                
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        setFormData(prev => ({ ...prev, profilePicture: data.url }));
                    }
                } else {
                    alert('Failed to upload image');
                }
            } catch (error) {
                console.error('Failed to upload image:', error);
                alert('Failed to upload profile picture');
            }
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch('/api/alumni/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setProfile(prev => ({ ...prev, ...formData }));
                alert('Profile Updated Successfully!');
            } else {
                alert('Failed to update profile');
            }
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
                                <h1 className="text-2xl font-bold text-zinc-900">Alumni Profile</h1>
                                <p className="text-sm text-zinc-500">Manage your personal details and mentorship status</p>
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
                                        <Label className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Department Graduated</Label>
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

                                     <div className="space-y-1.5">
                                        <Label className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Graduation Year</Label>
                                        <Input 
                                            name="graduationYear"
                                            placeholder="e.g. 2021" 
                                            value={formData.graduationYear} 
                                            onChange={handleInputChange}
                                            className="w-full bg-zinc-50 border-zinc-200 rounded-xl focus:border-rose-500 focus:ring-rose-500" 
                                        />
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
                                        <Label htmlFor="email" className="text-zinc-700 font-medium">Email Address</Label>
                                        <Input 
                                            id="email" 
                                            name="email" 
                                            value={formData.email} 
                                            disabled
                                            className="bg-zinc-100 text-zinc-500 border-zinc-200 rounded-xl cursor-not-allowed" 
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
                                        placeholder="Tell us a bit about yourself and your journey..."
                                        value={formData.bio} 
                                        onChange={handleInputChange}
                                        className="bg-zinc-50 border-zinc-200 min-h-[120px] focus-visible:ring-rose-500 rounded-xl resize-none" 
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Professional Details */}
                        <Card className="bg-white border-zinc-200 rounded-2xl shadow-sm">
                             <CardHeader className="border-b border-zinc-100 pb-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                                        <Building2 className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg text-zinc-900">Professional Details</CardTitle>
                                        <p className="text-xs text-zinc-500 font-medium">Where are you currently working?</p>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-zinc-700 font-medium">Current Company</Label>
                                        <Input 
                                            name="currentCompany"
                                            placeholder="e.g. Google, Microsoft" 
                                            value={formData.currentCompany} 
                                            onChange={handleInputChange}
                                            className="bg-zinc-50 border-zinc-200 focus-visible:ring-rose-500 rounded-xl" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-zinc-700 font-medium">Job Title</Label>
                                        <Input 
                                            name="jobTitle"
                                            placeholder="e.g. Software Engineer" 
                                            value={formData.jobTitle} 
                                            onChange={handleInputChange}
                                            className="bg-zinc-50 border-zinc-200 focus-visible:ring-rose-500 rounded-xl" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2 max-w-xs">
                                    <Label className="text-zinc-700 font-medium">Years of Experience</Label>
                                    <Input 
                                        type="number"
                                        name="yearsOfExperience"
                                        placeholder="e.g. 3" 
                                        value={formData.yearsOfExperience} 
                                        onChange={handleInputChange}
                                        className="bg-zinc-50 border-zinc-200 focus-visible:ring-rose-500 rounded-xl" 
                                    />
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
                                        <CardTitle className="text-lg text-zinc-900">Links & Skills</CardTitle>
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
                                            placeholder="Add a skill (e.g. System Design, Leadership)" 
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

                        {/* Mentorship Preference */}
                        <Card className="bg-white border-rose-200 rounded-2xl shadow-sm overflow-hidden">
                            <div className="bg-rose-50 p-6 flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shrink-0 shadow-sm border border-rose-100">
                                    <HeartHandshake className="w-6 h-6 text-rose-500" />
                                </div>
                                <div className="flex-1 text-center sm:text-left">
                                    <h3 className="text-lg font-bold text-zinc-900">Mentorship Program</h3>
                                    <p className="text-sm text-zinc-600 mt-1">
                                        Are you available to mentor current students? You can help guide them with interview prep, resume reviews, or general career advice.
                                    </p>
                                    <div className="mt-4 flex items-center justify-center sm:justify-start gap-3">
                                        <label className="relative inline-flex items-center cursor-pointer">
                                          <input 
                                              type="checkbox" 
                                              name="availableForMentorship"
                                              className="sr-only peer" 
                                              checked={formData.availableForMentorship}
                                              onChange={handleInputChange}
                                          />
                                          <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-rose-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
                                          <span className="ml-3 text-sm font-bold text-zinc-900">
                                            {formData.availableForMentorship ? "Yes, I'm available" : "Not right now"}
                                          </span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
