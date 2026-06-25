import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MockInterviewAttempt from '@/models/MockInterviewAttempt';
import { verifyAuth } from '@/lib/auth';

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: templateId } = await context.params;
    await connectDB();
    
    // We need to fetch the template to get the duration
    const MockInterviewTemplate = require('@/models/MockInterviewTemplate').default;
    const template = await MockInterviewTemplate.findById(templateId);
    if (!template) {
       return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    const newAttempt = await MockInterviewAttempt.create({
      studentId: session.userId,
      templateId: templateId,
      status: 'in-progress',
      qna: []
    });

    return NextResponse.json({ _id: newAttempt._id, duration: template.duration });
  } catch (error: any) {
    console.error('Failed to start interview attempt:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
