import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import AptitudeQuestion from '@/models/AptitudeQuestion';

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const topic = searchParams.get('topic');

    // Build query securely
    const query: any = {};
    if (topic && topic !== 'All') {
      query.topic = topic;
    }

    // Lean for performance since we don't need mongoose document methods for read
    const questions = await AptitudeQuestion.find(query).sort({ createdAt: -1 }).lean();
    
    return NextResponse.json(questions, { status: 200 });
  } catch (error) {
    // We only log generic errors or hide the exact message in production
    // For this boilerplate, we return a standard 500
    return NextResponse.json({ error: 'Failed to fetch aptitude questions' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();

    // Basic validation
    if (!body.title || !body.topic || !body.options || body.options.length !== 4 || typeof body.correctOptionIndex !== 'number' || !body.difficulty) {
        return NextResponse.json({ error: 'Invalid payload structure' }, { status: 400 });
    }

    const newQuestion = await AptitudeQuestion.create(body);
    return NextResponse.json(newQuestion, { status: 201 });
  } catch (error: any) {
    // If it's a validation error from mongoose, we can pass it securely
    if (error.name === 'ValidationError') {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 });
  }
}
