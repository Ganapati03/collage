import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import CodingQuestion from '@/models/CodingQuestion';
import CodingSubmission from '@/models/CodingSubmission';
import { verifyAuth } from '@/lib/auth';
import { validateCodingQuestion, sanitizeCodingQuestion } from '@/services/judge/validate-problem';

export async function GET() {
  try {
    await connectDB();
    const questions = await CodingQuestion.find({}).sort({ createdAt: -1 });
    
    // Check user session to see which ones are solved
    const session = await verifyAuth();
    let solvedProblemIds = new Set<string>();

    if (session && session.userId) {
      const solvedSubmissions = await CodingSubmission.find({
        user: session.userId,
        status: 'Accepted'
      }).select('problem');

      solvedSubmissions.forEach(sub => {
        solvedProblemIds.add(sub.problem.toString());
      });
    }
    
    // Map _id to id for frontend compatibility and inject solved status
    const mappedQuestions = questions.map(q => ({
      ...q.toObject(),
      id: q._id.toString(),
      _id: undefined,
      solved: solvedProblemIds.has(q._id.toString())
    }));
    
    return NextResponse.json(mappedQuestions);
  } catch (error: any) {
    console.error('Error fetching coding questions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch coding questions' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();

    const validation = validateCodingQuestion(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Invalid coding question', issues: validation.issues },
        { status: 400 }
      );
    }

    const sanitized = validation.sanitized || sanitizeCodingQuestion(body);
    const newQuestion = await CodingQuestion.create(sanitized);
    
    return NextResponse.json({
      ...newQuestion.toObject(),
      id: newQuestion._id.toString()
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating coding question:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create coding question' },
      { status: 500 }
    );
  }
}
