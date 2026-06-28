import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import AptitudeQuestion from '@/models/AptitudeQuestion';

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await context.params;
    
    if (!id) {
        return NextResponse.json({ error: 'Question ID is required' }, { status: 400 });
    }

    const deleted = await AptitudeQuestion.findByIdAndDelete(id);
    if (!deleted) {
        return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete question' }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
    try {
        await connectDB();
        const { id } = await context.params;
        
        if (!id) {
            return NextResponse.json({ error: 'Question ID is required' }, { status: 400 });
        }

        const body = await request.json();
        
        // Prevent ID overwriting
        delete body._id;

        const updated = await AptitudeQuestion.findByIdAndUpdate(id, body, { new: true, runValidators: true });
        if (!updated) {
            return NextResponse.json({ error: 'Question not found' }, { status: 404 });
        }

        return NextResponse.json(updated, { status: 200 });
    } catch (error: any) {
        if (error.name === 'ValidationError') {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to update question' }, { status: 500 });
    }
}
