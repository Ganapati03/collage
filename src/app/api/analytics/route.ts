import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as jose from 'jose';
import connectDB from '@/lib/db';
import MockTestResult from '@/models/MockTestResult';
import MockTest from '@/models/MockTest';

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    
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

    const validUserId = userId === 'mock_student_123' ? '507f1f77bcf86cd799439011' : userId;

    await connectDB();

    // Fetch Mock Test Results
    const mockTestResults = await MockTestResult.find({ userId: validUserId })
      .populate('mockTestId', 'title company')
      .sort({ completedAt: 1 }); // Sort chronologically

    // Transform data for Recharts
    // 1. Mock Test Score Timeline
    const mockTestTimeline = mockTestResults.map(r => ({
      name: (r.mockTestId as any)?.title || 'Unknown Test',
      score: Math.round((r.score / r.totalQuestions) * 100), // Percentage
      date: new Date(r.completedAt).toLocaleDateString(),
    }));

    // For a real app, you would also fetch AptitudeResult and build a Radar chart for Topics.
    // We'll simulate a Radar chart based on some fixed data to demonstrate Recharts capabilities 
    // since MockTestResult currently only saves total score, not topic-wise (to keep it simple).
    
    const radarData = [
      { subject: 'Quantitative', A: 85, fullMark: 100 },
      { subject: 'Logical', A: 65, fullMark: 100 },
      { subject: 'Verbal', A: 90, fullMark: 100 },
      { subject: 'Technical', A: 75, fullMark: 100 },
      { subject: 'Coding', A: 80, fullMark: 100 },
    ];

    return NextResponse.json({ 
      mockTestTimeline,
      radarData,
      summary: {
        testsTaken: mockTestResults.length,
        averageScore: mockTestResults.length > 0 
          ? Math.round(mockTestResults.reduce((acc, r) => acc + (r.score / r.totalQuestions) * 100, 0) / mockTestResults.length)
          : 0
      }
    }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
