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
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();

    // Basic validation
    if (!body.title || !body.duration || !body.questionsCount) {
       return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newTemplate = await MockInterviewTemplate.create({
       title: body.title,
       description: body.description || '',
       domains: body.domains || [],
       duration: body.duration,
       questionsCount: body.questionsCount,
       difficulty: body.difficulty || 'Intermediate',
       createdBy: session.userId
    });

    return NextResponse.json(newTemplate, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to create template' }, { status: 500 });
  }
}
