import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MockInterviewTemplate from '@/models/MockInterviewTemplate';
import { verifyAuth } from '@/lib/auth';

export async function PUT(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    await connectDB();
    
    const updatedTemplate = await MockInterviewTemplate.findByIdAndUpdate(
        id, 
        {
            title: body.title,
            description: body.description,
            domains: body.domains,
            duration: body.duration,
            questionsCount: body.questionsCount,
            difficulty: body.difficulty
        },
        { new: true }
    );
    
    if (!updatedTemplate) {
        return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }
    
    return NextResponse.json(updatedTemplate, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update template' }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    await connectDB();
    
    await MockInterviewTemplate.findByIdAndDelete(id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete template' }, { status: 500 });
  }
}
