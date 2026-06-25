import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import ProctoringSession from '@/models/ProctoringSession';
import { verifyAuth } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const auth = await verifyAuth();
    if (!auth || auth.role !== 'officer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    
    // Fetch all sessions, maybe join with user data if needed (if user model is referenced or studentId is the User _id)
    // Here we'll just fetch sessions and sort by recent
    const sessions = await ProctoringSession.find({}).sort({ createdAt: -1 }).limit(100);

    return NextResponse.json({ sessions }, { status: 200 });
  } catch (error) {
    console.error('Error fetching proctoring sessions:', error);
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 });
  }
}
