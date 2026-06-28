import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/auth';
import connectDB from '@/lib/db';
import User from '@/models/User';
import StudentProfile from '@/models/StudentProfile';
import AlumniProfile from '@/models/AlumniProfile';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    
    if (!sessionCookie) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const payload = await decrypt(sessionCookie);
    if (!payload || !payload.userId) {
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(payload.userId).select('-password');
    
    if (!user) {
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    let profileData: any = {};

    if (user.role === 'student') {
        const studentProfile = await StudentProfile.findOne({ user: user._id });
        if (studentProfile) {
            profileData = {
                department: studentProfile.department,
                year: studentProfile.year,
                image: studentProfile.image
            };
        }
    } else if (user.role === 'alumni') {
        const alumniProfile = await AlumniProfile.findOne({ user: user._id });
        if (alumniProfile) {
            profileData = {
                company: alumniProfile.company,
                graduationYear: alumniProfile.graduationYear,
                image: alumniProfile.image
            };
        }
    }

    return NextResponse.json({
        authenticated: true,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            ...profileData
        }
    }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}
