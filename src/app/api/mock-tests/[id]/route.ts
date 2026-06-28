import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MockTest from '@/models/MockTest';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await context.params;
    const test = await MockTest.findById(id);
    
    if (!test) {
      return NextResponse.json({ error: 'Mock Test not found' }, { status: 404 });
    }

    // Return the test without the correctOption field to prevent cheating
    const testWithoutAnswers = test.toObject();
    testWithoutAnswers.questions = testWithoutAnswers.questions.map((q: any) => {
      const { correctOption, ...rest } = q;
      return rest;
    });

    return NextResponse.json({ test: testWithoutAnswers }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await context.params;
    const test = await MockTest.findByIdAndDelete(id);
    
    if (!test) {
      return NextResponse.json({ error: 'Mock Test not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Mock test deleted successfully' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
