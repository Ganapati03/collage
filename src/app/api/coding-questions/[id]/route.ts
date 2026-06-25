import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import CodingQuestion from '@/models/CodingQuestion';

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const question = await CodingQuestion.findById(params.id);
    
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
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const body = await req.json();
    
    // Ensure difficulty matches exact Enum
    if (body.difficulty) {
       body.difficulty = body.difficulty.charAt(0).toUpperCase() + body.difficulty.slice(1).toLowerCase();
       if (!['Easy', 'Medium', 'Hard'].includes(body.difficulty)) {
           body.difficulty = 'Medium'; // Fallback
       }
    }
    
    const updatedQuestion = await CodingQuestion.findByIdAndUpdate(
      params.id,
      body,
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
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const deletedQuestion = await CodingQuestion.findByIdAndDelete(params.id);
    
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
