import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import AptitudeResult from '@/models/AptitudeResult';
import { verifyAuth } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();

    const studentId = session.userId;

    if (!body.topic || typeof body.score !== 'number' || !body.totalQuestions || typeof body.percentage !== 'number' || !Array.isArray(body.answers)) {
        return NextResponse.json({ error: 'Invalid payload structure' }, { status: 400 });
    }

    const payload = {
        studentId,
        topic: body.topic,
        score: body.score,
        totalQuestions: body.totalQuestions,
        percentage: body.percentage,
        answers: body.answers
    };

    const newResult = await AptitudeResult.create(payload);
    
    return NextResponse.json({ success: true, resultId: newResult._id }, { status: 201 });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to save quiz result' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const studentId = session.userId;

    // Fetch historical results for the student
    const results = await AptitudeResult.find({ studentId }).sort({ createdAt: -1 }).lean();
    
    return NextResponse.json(results, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch aptitude results' }, { status: 500 });
  }
}
