import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as jose from 'jose';
import connectDB from '@/lib/db';
import User from '@/models/User';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    // Check authentication and authorization (must be officer)
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    
    if (token) {
      try {
        const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret');
        const { payload } = await jose.jwtVerify(token, secret);
        if (payload.role !== 'officer') {
          return NextResponse.json({ error: 'Unauthorized: Officers only' }, { status: 403 });
        }
      } catch (e) {
        return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
      }
    } else {
      // In dev environment, we might want to allow this if testing without auth, 
      // but let's enforce it since we have auth working.
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    await connectDB();
    
    // Fetch all students, excluding password
    const students = await User.find({ role: 'student' })
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ students }, { status: 200 });
  } catch (error: any) {
    console.error("API Error in /api/officer/students:", error);
    return NextResponse.json({ error: error?.message || String(error) || "Unknown Error" }, { status: 500 });
  }
}
