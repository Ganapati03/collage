import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import CodingQuestion from '@/models/CodingQuestion';
import { validateCodingQuestion, sanitizeCodingQuestion } from '@/services/judge/validate-problem';

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;
    const question = await CodingQuestion.findById(id);
    
    if (!question) {
      return NextResponse.json(
        { error: 'Question not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      ...question.toObject(),
      id: question._id.toString(),
      _id: undefined
    });
  } catch (error: any) {
    console.error('Error fetching question:', error);
    return NextResponse.json(
      { error: 'Failed to fetch question' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;
    const body = await req.json();

    const validation = validateCodingQuestion(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Invalid coding question', issues: validation.issues },
        { status: 400 }
      );
    }

    const sanitized = validation.sanitized || sanitizeCodingQuestion(body);

    const updatedQuestion = await CodingQuestion.findByIdAndUpdate(
      id,
      sanitized,
      { new: true, runValidators: true }
    );
    
    if (!updatedQuestion) {
      return NextResponse.json(
        { error: 'Question not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      ...updatedQuestion.toObject(),
      id: updatedQuestion._id.toString()
    });
  } catch (error: any) {
    console.error('Error updating question:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update question' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    
    const { id } = await context.params;
    const deletedQuestion = await CodingQuestion.findByIdAndDelete(id);
    
    if (!deletedQuestion) {
      return NextResponse.json(
        { error: 'Question not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ message: 'Question deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting question:', error);
    return NextResponse.json(
      { error: 'Failed to delete question' },
      { status: 500 }
    );
  }
}
