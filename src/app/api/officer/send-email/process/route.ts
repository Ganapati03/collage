import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import connectDB from '@/lib/db';
import SystemConfig from '@/models/SystemConfig';
import EmailJob from '@/models/EmailJob';
import nodemailer from 'nodemailer';
import path from 'path';

export async function POST(req: Request) {
  try {
    const session = await verifyAuth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { batchId } = await req.json();

    if (!batchId) {
      return NextResponse.json({ error: 'Missing batchId' }, { status: 400 });
    }

    await connectDB();

    // 1. Fetch up to 5 PENDING jobs for this batch
    const jobs = await EmailJob.find({ batchId, status: 'PENDING' }).limit(5);

    if (jobs.length === 0) {
      // Check total remaining to see if we're done
      const remaining = await EmailJob.countDocuments({ batchId, status: 'PENDING' });
      return NextResponse.json({ success: true, processed: 0, remaining }, { status: 200 });
    }

    // 2. Fetch SMTP config
    const config = await SystemConfig.findOne({});
    if (!config || !config.smtpEmail || !config.smtpPassword) {
      return NextResponse.json({ error: 'SMTP Configuration is missing.' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: config.smtpEmail,
        pass: config.smtpPassword,
      },
    });

    const publicDir = path.join(process.cwd(), 'public');

    let processedCount = 0;

    // 3. Process jobs sequentially to avoid Google rate limits or connection drops
    for (const job of jobs) {
      try {
        const masterHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; }
              .email-wrapper { max-width: 650px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; }
              .header { background-color: #ffffff; padding: 30px; text-align: center; border-bottom: 3px solid #e11d48; }
              .header img { max-height: 70px; }
              .content { padding: 40px 40px; color: #334155; font-size: 16px; line-height: 1.6; }
              .footer { background-color: #f8fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0; }
              .accreditations { display: flex; justify-content: center; align-items: center; flex-wrap: wrap; gap: 15px; margin-bottom: 20px; }
              .accreditations img { height: 40px; object-fit: contain; mix-blend-mode: multiply; }
              .footer-text { color: #64748b; font-size: 13px; margin: 0; }
              .divider { height: 1px; background-color: #e2e8f0; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="email-wrapper">
              <div class="header"><img src="cid:atria_logo" alt="Atria Logo" /></div>
              <div class="content">${job.body}</div>
              <div class="footer">
                <div class="accreditations">
                  <img src="cid:25_years" alt="25 Years" />
                  <img src="cid:vtu" alt="VTU" />
                  <img src="cid:aicte" alt="AICTE" />
                  <img src="cid:naac" alt="NAAC" />
                  <img src="cid:nba" alt="NBA" />
                </div>
                <div class="divider"></div>
                <p class="footer-text">Atria Placement Cell<br/>© ${new Date().getFullYear()} Atria Institute of Technology.</p>
              </div>
            </div>
          </body>
          </html>
        `;

        await transporter.sendMail({
          from: `"Atria Placement Cell" <${config.smtpEmail}>`,
          to: job.recipientEmail,
          subject: job.subject,
          html: masterHtml,
          attachments: [
            { filename: 'Atria-logo.png', path: path.join(publicDir, 'Atria-logo.f721d879.png'), cid: 'atria_logo' },
            { filename: '25-years.png', path: path.join(publicDir, '25-years.7b1e3f73.png'), cid: '25_years' },
            { filename: 'vtu.jpg', path: path.join(publicDir, 'vtu.jpg'), cid: 'vtu' },
            { filename: 'aicte.jpg', path: path.join(publicDir, 'aicte.jpg'), cid: 'aicte' },
            { filename: 'naac.png', path: path.join(publicDir, 'naac.7d1adb90.png'), cid: 'naac' },
            { filename: 'nba.jpg', path: path.join(publicDir, 'nba.jpg'), cid: 'nba' }
          ]
        });

        // Mark SENT
        job.status = 'SENT';
        await job.save();
        processedCount++;
      } catch (err: any) {
        // Mark FAILED
        job.status = 'FAILED';
        job.error = err.message;
        await job.save();
        console.error(`Failed to send email to ${job.recipientEmail}:`, err);
      }
    }

    const remaining = await EmailJob.countDocuments({ batchId, status: 'PENDING' });

    return NextResponse.json({ 
      success: true, 
      processed: processedCount, 
      remaining 
    }, { status: 200 });

  } catch (error: any) {
    console.error('Process queue error:', error);
    return NextResponse.json({ error: 'Failed to process email queue.' }, { status: 500 });
  }
}
