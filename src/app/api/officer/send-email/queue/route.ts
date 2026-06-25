import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import connectDB from '@/lib/db';
import EmailJob from '@/models/EmailJob';

export async function POST(req: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { recipients, subject, html } = await req.json();

    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return NextResponse.json({ error: 'Missing or empty recipients array' }, { status: 400 });
    }

    if (!subject || !html) {
      return NextResponse.json({ error: 'Missing subject or html' }, { status: 400 });
    }

    await connectDB();

    const batchId = Date.now().toString() + Math.random().toString(36).substring(7);

    // Prepare jobs with dynamic name substitution
    const jobs = recipients.map(recipient => {
      const parsedSubject = subject.replace(/{{name}}/gi, recipient.name || 'User');
      const parsedBody = html.replace(/{{name}}/gi, recipient.name || 'User');

      return {
        recipientEmail: recipient.email,
        recipientName: recipient.name || 'User',
        subject: parsedSubject,
        body: parsedBody,
        status: 'PENDING',
        batchId: batchId
      };
    });

    // Bulk insert for maximum performance
    await EmailJob.insertMany(jobs);

    return NextResponse.json({ 
      success: true, 
      batchId: batchId,
      totalQueued: jobs.length
    }, { status: 201 });

  } catch (error: any) {
    console.error('Queue error:', error);
    return NextResponse.json({ error: 'Failed to queue emails.' }, { status: 500 });
  }
}
