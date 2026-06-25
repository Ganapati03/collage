import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import connectDB from '@/lib/db';
import Resume from '@/models/Resume';

export async function GET() {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const resumes = await Resume.find({ user: session.userId }).sort({ createdAt: -1 });

    const mappedResumes = resumes.map(r => ({
      id: r._id.toString(),
      fileName: r.fileName,
      uploadDate: r.createdAt.toISOString(),
      atsScore: r.analysis.atsScore,
      version: r.version,
      analysis: r.analysis
    }));

    return NextResponse.json({ resumes: mappedResumes }, { status: 200 });
  } catch (error: any) {
    console.error('Resume history error:', error);
    return NextResponse.json({ error: 'Failed to fetch resume history.' }, { status: 500 });
  }
}
