import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MockTest from '@/models/MockTest';

export async function GET() {
  try {
    await connectDB();
    // Exclude the 'questions' array so we only send metadata to the list page
    const tests = await MockTest.find({}).select('-questions').sort({ createdAt: -1 });
    return NextResponse.json({ tests }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    await connectDB();

    const newTest = new MockTest({
      title: data.title,
      description: data.description,
      duration: data.duration,
      company: data.company,
      questions: data.questions
    });

    await newTest.save();
    return NextResponse.json({ success: true, test: newTest }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
