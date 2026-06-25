import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as jose from 'jose';
import connectDB from '@/lib/db';
import SystemConfig from '@/models/SystemConfig';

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

export async function GET() {
  try {
    const isOfficer = await verifyOfficer();
    if (!isOfficer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const config = await SystemConfig.getSingleton();

    // Mask the API Key if it exists
    let maskedKey = '';
    if (config.openRouterApiKey) {
      if (config.openRouterApiKey.length > 8) {
        maskedKey = config.openRouterApiKey.substring(0, 4) + '••••••••••••••••' + config.openRouterApiKey.substring(config.openRouterApiKey.length - 4);
      } else {
        maskedKey = '••••••••';
      }
    }

    let maskedSmtpPassword = '';
    if (config.smtpPassword) {
      maskedSmtpPassword = '••••••••••••••••';
    }

    return NextResponse.json({
      openRouterApiKey: maskedKey,
      openRouterModel: config.openRouterModel,
      smtpEmail: config.smtpEmail || '',
      smtpPassword: maskedSmtpPassword,
      totalTokensUsed: config.totalTokensUsed || 0,
    }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const isOfficer = await verifyOfficer();
    if (!isOfficer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const body = await request.json();
    const { openRouterApiKey, openRouterModel, smtpEmail, smtpPassword } = body;

    const config = await SystemConfig.getSingleton();

    // Only update the API key if it's NOT masked
    if (openRouterApiKey && !openRouterApiKey.includes('••••')) {
      config.openRouterApiKey = openRouterApiKey;
    }

    if (openRouterModel !== undefined) {
      config.openRouterModel = openRouterModel;
    }

    if (smtpEmail !== undefined) {
      config.smtpEmail = smtpEmail;
    }

    if (smtpPassword && !smtpPassword.includes('••••')) {
      config.smtpPassword = smtpPassword;
    }

    await config.save();

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 });
  }
}
