import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/auth';
import connectDB from '@/lib/db';
import MentorshipRequest from '@/models/MentorshipRequest';
import User from '@/models/User';

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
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
         return NextResponse.json({ error: 'Only alumni can update requests' }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const { status, meetingDate, meetingTime, meetingLink } = body;

    const request = await MentorshipRequest.findById(id);
    if (!request) {
        return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    if (request.alumni.toString() !== payload.userId) {
         return NextResponse.json({ error: 'Unauthorized to update this request' }, { status: 403 });
    }

    request.status = status || request.status;
    if (meetingDate) request.meetingDate = meetingDate;
    if (meetingTime) request.meetingTime = meetingTime;
    if (meetingLink) request.meetingLink = meetingLink;

    await request.save();

    return NextResponse.json(request, { status: 200 });
  } catch (error) {
    console.error('Error updating mentorship request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
