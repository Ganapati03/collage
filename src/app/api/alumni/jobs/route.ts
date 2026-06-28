import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/auth';
import connectDB from '@/lib/db';
import JobOpportunity from '@/models/JobOpportunity';
import User from '@/models/User';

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
         return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const jobs = await JobOpportunity.find({ postedBy: user._id }).sort({ createdAt: -1 });

    return NextResponse.json(jobs, { status: 200 });

  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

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
    
    const user = await User.findById(payload.userId);
    if (!user || user.role !== 'alumni') {
         return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, company, location, type, link, description } = body;

    if (!title || !company || !location || !type || !link || !description) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newJob = await JobOpportunity.create({
      title,
      company,
      location,
      type,
      link,
      description,
      postedBy: user._id
    });

    return NextResponse.json(newJob, { status: 201 });

  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
