import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import ProctoringSession from '@/models/ProctoringSession';
import { verifyAuth } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const auth = await verifyAuth();
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { examId, examType } = await req.json();

    const session = await ProctoringSession.create({
      studentId: auth.userId,
      examId,
      examType: examType || 'MockTest',
      status: 'active',
      warningCount: 0,
    });

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    console.error('Error creating proctoring session:', error);
    return NextResponse.json({ error: 'Failed to create session' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await verifyAuth();
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { sessionId, status, warningCount } = await req.json();

    const updateData: any = { status };
    if (status === 'completed' || status === 'terminated') {
      updateData.endTime = new Date();
    }
    if (warningCount !== undefined) {
      updateData.warningCount = warningCount;
    }

    const session = await ProctoringSession.findOneAndUpdate(
      { _id: sessionId, studentId: auth.userId },
      updateData,
      { new: true }
    );

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    return NextResponse.json({ session }, { status: 200 });
  } catch (error) {
    console.error('Error updating proctoring session:', error);
    return NextResponse.json({ error: 'Failed to update session' }, { status: 500 });
  }
}
