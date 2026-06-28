import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/auth';
import connectDB from '@/lib/db';
import MentorshipRequest from '@/models/MentorshipRequest';
import User from '@/models/User';
import StudentProfile from '@/models/StudentProfile'; // needed for population
import AlumniProfile from '@/models/AlumniProfile';

export async function POST(req: Request) {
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
    
    const body = await req.json();
    const { alumniId, topic, message } = body;

    if (!alumniId || !topic || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if alumni user exists
    const alumniUser = await User.findById(alumniId);
    if (!alumniUser || alumniUser.role !== 'alumni') {
        return NextResponse.json({ error: 'Invalid alumni ID' }, { status: 400 });
    }

    const newRequest = await MentorshipRequest.create({
      student: payload.userId,
      alumni: alumniId,
      topic,
      message,
      status: 'pending'
    });

    return NextResponse.json(newRequest, { status: 201 });
  } catch (error) {
    console.error('Error creating mentorship request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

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
    if (!user) {
         return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let query = {};
    if (user.role === 'student') {
        query = { student: user._id };
    } else if (user.role === 'alumni') {
        query = { alumni: user._id };
    } else {
         return NextResponse.json({ error: 'Invalid role for mentorship' }, { status: 403 });
    }

    const requests = await MentorshipRequest.find(query)
        .populate({
            path: 'student',
            select: 'name email',
        })
        .populate({
            path: 'alumni',
            select: 'name email',
        })
        .sort({ createdAt: -1 });

    // Since we don't have the StudentProfile automatically linked in the User model natively, 
    // we need to fetch student profiles manually or using a virtual if we want department/year etc.
    // For now, let's fetch profiles manually for the list.
    const formattedRequests = await Promise.all(requests.map(async (reqDoc) => {
        let studentDetails = { department: 'Unknown', year: 'Unknown', image: 'https://i.pravatar.cc/150' };
        if (reqDoc.student) {
             const sp = await StudentProfile.findOne({ user: reqDoc.student._id });
             if (sp) {
                 studentDetails = { department: sp.department, year: sp.year, image: sp.image };
             }
        }
        
        let alumniDetails = { image: 'https://i.pravatar.cc/150' };
        if (reqDoc.alumni) {
            const ap = await AlumniProfile.findOne({ user: reqDoc.alumni._id });
            if (ap) {
                alumniDetails = { image: ap.image };
            }
        }

        return {
            id: reqDoc._id,
            topic: reqDoc.topic,
            message: reqDoc.message,
            status: reqDoc.status,
            requestedDate: reqDoc.createdAt,
            meetingDate: reqDoc.meetingDate,
            meetingTime: reqDoc.meetingTime,
            meetingLink: reqDoc.meetingLink,
            student: {
                id: reqDoc.student?._id,
                name: reqDoc.student?.name || 'Unknown',
                ...studentDetails,
            },
            alumni: {
                 id: reqDoc.alumni?._id,
                 name: reqDoc.alumni?.name || 'Unknown',
                 ...alumniDetails,
            }
        };
    }));

    return NextResponse.json(formattedRequests, { status: 200 });
  } catch (error) {
    console.error('Error fetching mentorship requests:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
