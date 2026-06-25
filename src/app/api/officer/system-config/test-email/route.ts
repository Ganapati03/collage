import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as jose from 'jose';
import connectDB from '@/lib/db';
import SystemConfig from '@/models/SystemConfig';
import { sendEmail } from '@/lib/mail';

export const dynamic = 'force-dynamic';

async function verifyOfficer() {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;
  if (!token) return false;
  
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret');
    const { payload } = await jose.jwtVerify(token, secret);
    return payload.role === 'officer';
  } catch (e) {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const isOfficer = await verifyOfficer();
    if (!isOfficer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: 'Destination email is required' }, { status: 400 });
    }

    await connectDB();
    const config = await SystemConfig.getSingleton();

    if (!config.smtpEmail || !config.smtpPassword) {
      return NextResponse.json({ error: 'SMTP credentials are not fully configured in the system.' }, { status: 400 });
    }

    // Fire test email
    const subject = "SMTP Test Connection - Atria Placement App";
    const body = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaec; border-radius: 8px;">
        <h2 style="color: #10b981;">SMTP Connection Successful! 🎉</h2>
        <p>Hello,</p>
        <p>If you are receiving this email, your Google Free SMTP configuration in the Atria Placement App admin panel is working perfectly.</p>
        <p>The system is now capable of sending emails for password resets, announcements, and template automations.</p>
        <br/>
        <p style="font-size: 14px; color: #666;">- System Diagnostics Service</p>
      </div>
    `;

    await sendEmail(email, subject, body);

    return NextResponse.json({ success: true, message: 'Test email dispatched successfully!' }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to send test email. Check your App Password and settings.' }, { status: 500 });
  }
}
