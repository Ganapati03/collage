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

export async function POST(request: Request) {
  try {
    const isOfficer = await verifyOfficer();
    if (!isOfficer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const config = await SystemConfig.getSingleton();

    if (!config.openRouterApiKey) {
      return NextResponse.json({ error: 'No API Key configured' }, { status: 400 });
    }

    // Ping OpenRouter API to verify key and fetch credits
    const response = await fetch('https://openrouter.ai/api/v1/auth/key', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${config.openRouterApiKey}`,
      },
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to authenticate with OpenRouter. Check your API Key.' }, { status: 400 });
    }

    const data = await response.json();
    
    // OpenRouter returns { data: { label: string, usage: number, limit: number | null, is_free_tier: boolean } }
    return NextResponse.json({ 
      success: true,
      data: data.data 
    }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 });
  }
}
