import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as jose from 'jose';
import connectDB from '@/lib/db';
import MockTest from '@/models/MockTest';
import MockTestResult from '@/models/MockTestResult';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    // Authenticate
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    
    // For local development, if no token, fallback to mock user
    let userId = 'mock_student_123';
    
    if (token) {
      try {
        const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret');
        const { payload } = await jose.jwtVerify(token, secret);
        userId = payload.userId as string;
      } catch (e) {
        return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
      }
    }

    const { answers, timeTaken } = await request.json();

    if (!answers || timeTaken === undefined) {
      return NextResponse.json({ error: 'Missing answers or timeTaken' }, { status: 400 });
    }

    await connectDB();
    const test = await MockTest.findById(id);
    
    if (!test) {
      return NextResponse.json({ error: 'Mock Test not found' }, { status: 404 });
    }

    // Evaluate score
    let score = 0;
    test.questions.forEach((q: any, idx: number) => {
      // answers is an object like { "0": 2, "1": "some code" }
      if (q.type === 'mcq') {
        if (answers[idx] === q.correctOption) {
          score += 1;
        }
      } else if (q.type === 'coding') {
        // Coding questions are manually evaluated later, so they don't instantly add to the auto-score
        // But we store the answer.
      }
    });

    const validUserId = userId === 'mock_student_123' ? '507f1f77bcf86cd799439011' : userId;

    const result = new MockTestResult({
      userId: validUserId,
      mockTestId: test._id,
      score,
      totalQuestions: test.questions.length,
      timeTaken,
      answers
    });

    await result.save();

    return NextResponse.json({ 
      success: true, 
      score, 
      totalQuestions: test.questions.length,
      resultId: result._id 
    }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
