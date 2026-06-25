import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import connectDB from '@/lib/db';
import Resume from '@/models/Resume';
import fs from 'fs';
import zlib from 'zlib';
import path from 'path';

export async function GET(req: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return new NextResponse('Missing resume ID', { status: 400 });
    }

    await connectDB();

    const resume = await Resume.findOne({ _id: id, user: session.userId });
    if (!resume) {
      return new NextResponse('Resume not found', { status: 404 });
    }

    const localFilePath = resume.localFilePath;

    if (!fs.existsSync(localFilePath)) {
      return new NextResponse('File missing from server storage', { status: 404 });
    }

    // Read compressed file
    const compressedBuffer = fs.readFileSync(localFilePath);

    // Decompress the file
    const decompressedBuffer = zlib.gunzipSync(compressedBuffer);

    // Determine content type based on extension
    const ext = path.extname(resume.fileName).toLowerCase();
    let contentType = 'application/octet-stream';
    if (ext === '.pdf') contentType = 'application/pdf';
    else if (ext === '.doc') contentType = 'application/msword';
    else if (ext === '.docx') contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    return new NextResponse(decompressedBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        // Inline means it will try to display it in browser if possible, 
        // fallback to download if browser doesn't support viewing
        'Content-Disposition': `inline; filename="${resume.fileName}"`,
      },
    });
  } catch (error: any) {
    console.error('Resume view error:', error);
    return new NextResponse('Failed to retrieve resume', { status: 500 });
  }
}
