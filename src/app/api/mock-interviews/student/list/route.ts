import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MockInterviewTemplate from '@/models/MockInterviewTemplate';
import { verifyAuth } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const templates = await MockInterviewTemplate.find({}).sort({ createdAt: -1 });

    return NextResponse.json(templates);
  } catch (error: any) {
    console.error('Failed to fetch interview templates:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
