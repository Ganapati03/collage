import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as jose from 'jose';
import { validateCodingQuestion } from '@/services/judge/validate-problem';

export const dynamic = 'force-dynamic';

async function verifyOfficer() {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;
  if (!token) return false;

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret');
    const { payload } = await jose.jwtVerify(token, secret);
    return payload.role === 'officer';
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const isOfficer = await verifyOfficer();
    if (!isOfficer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const result = validateCodingQuestion(body);

    return NextResponse.json(result, { status: result.valid ? 200 : 400 });
  } catch (error: any) {
    console.error('Validate coding question error:', error);
    return NextResponse.json({ error: error.message || 'Validation failed' }, { status: 500 });
  }
}
