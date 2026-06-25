import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import connectDB from '@/lib/db';
import Resume from '@/models/Resume';
import fs from 'fs';

export async function DELETE(req: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing resume ID' }, { status: 400 });
    }

    await connectDB();

    // Find the resume belonging to the user
    const resume = await Resume.findOne({ _id: id, user: session.userId });
    
    if (!resume) {
      return NextResponse.json({ error: 'Resume not found or unauthorized' }, { status: 404 });
    }

    // Attempt to delete the file from local storage
    try {
      if (fs.existsSync(resume.localFilePath)) {
        fs.unlinkSync(resume.localFilePath);
      }
    } catch (fsError) {
      console.error('Error deleting local file:', fsError);
      // We continue to delete from DB even if file deletion fails
    }

    // Delete from DB
    await Resume.deleteOne({ _id: id });

    return NextResponse.json({ success: true, message: 'Resume deleted successfully' }, { status: 200 });
  } catch (error: any) {
    console.error('Resume deletion error:', error);
    return NextResponse.json({ error: 'Failed to delete resume' }, { status: 500 });
  }
}
