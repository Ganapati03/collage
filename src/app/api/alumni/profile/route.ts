import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/auth';
import connectDB from '@/lib/db';
import User from '@/models/User';
import AlumniProfile from '@/models/AlumniProfile';

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await decrypt(sessionCookie);
    if (!payload || !payload.userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    
    const user = await User.findById(payload.userId);
    if (!user || user.role !== 'alumni') {
         return NextResponse.json({ error: 'User not found or not an alumni' }, { status: 404 });
    }

    const profile = await AlumniProfile.findOne({ user: user._id });

    if (!profile) {
        return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    return NextResponse.json({
        user: {
            name: user.name,
            email: user.email,
            role: user.role,
            department: profile.department || '',
            graduationYear: profile.graduationYear || '',
            bio: profile.bio || '',
            phone: profile.phone || '',
            currentCompany: profile.company || '',
            jobTitle: profile.role || '',
            yearsOfExperience: profile.yearsOfExperience || '',
            skills: profile.skills || [],
            githubLink: profile.githubLink || '',
            linkedinLink: profile.linkedinLink || '',
            profilePicture: profile.image || '',
            availableForMentorship: profile.available
        }
    }, { status: 200 });

  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await decrypt(sessionCookie);
    if (!payload || !payload.userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    
    const user = await User.findById(payload.userId);
    if (!user || user.role !== 'alumni') {
         return NextResponse.json({ error: 'User not found or not an alumni' }, { status: 404 });
    }

    const body = await req.json();

    // Update user collection
    if (body.name) {
        user.name = body.name;
        await user.save();
    }

    // Update profile collection
    const updateData: any = {};
    if (body.department !== undefined) updateData.department = body.department;
    if (body.graduationYear !== undefined) updateData.graduationYear = body.graduationYear;
    if (body.bio !== undefined) updateData.bio = body.bio;
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.currentCompany !== undefined) updateData.company = body.currentCompany;
    if (body.jobTitle !== undefined) updateData.role = body.jobTitle;
    if (body.yearsOfExperience !== undefined) updateData.yearsOfExperience = body.yearsOfExperience;
    if (body.skills !== undefined) updateData.skills = body.skills;
    if (body.githubLink !== undefined) updateData.githubLink = body.githubLink;
    if (body.linkedinLink !== undefined) updateData.linkedinLink = body.linkedinLink;
    if (body.profilePicture !== undefined) updateData.image = body.profilePicture;
    if (body.availableForMentorship !== undefined) updateData.available = body.availableForMentorship;

    const profile = await AlumniProfile.findOneAndUpdate(
        { user: user._id },
        { $set: updateData },
        { new: true, upsert: true }
    );

    return NextResponse.json({ success: true, profile }, { status: 200 });

  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
