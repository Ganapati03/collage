import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import CheatIncident from '@/models/CheatIncident';
import ProctoringSession from '@/models/ProctoringSession';
import { verifyAuth } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const auth = await verifyAuth();
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { sessionId, type, description, snapshotUrl } = await req.json();

    // Verify the session belongs to the user
    const session = await ProctoringSession.findOne({ _id: sessionId, studentId: auth.userId });
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const incident = await CheatIncident.create({
      sessionId,
      studentId: auth.userId,
      type,
      description,
      snapshotUrl
    });

    return NextResponse.json({ incident }, { status: 201 });
  } catch (error) {
    console.error('Error logging cheat incident:', error);
    return NextResponse.json({ error: 'Failed to log incident' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const auth = await verifyAuth(req);
    if (!auth || auth.role !== 'officer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');

    const query = sessionId ? { sessionId } : {};
    
    const incidents = await CheatIncident.find(query).sort({ timestamp: -1 });

    return NextResponse.json({ incidents }, { status: 200 });
  } catch (error) {
    console.error('Error fetching incidents:', error);
    return NextResponse.json({ error: 'Failed to fetch incidents' }, { status: 500 });
  }
}
