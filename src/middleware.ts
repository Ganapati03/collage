import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import * as jose from 'jose';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only protect /dashboard routes
  if (!pathname.startsWith('/dashboard')) {
    return NextResponse.next();
  }

  const token = request.cookies.get('session')?.value;

  if (!token) {
    // Determine which login page to redirect to based on the attempted path
    let loginUrl = new URL('/auth/student/login', request.url);
    if (pathname.startsWith('/dashboard/officer')) {
      loginUrl = new URL('/auth/officer/login', request.url);
    } else if (pathname.startsWith('/dashboard/alumni')) {
      loginUrl = new URL('/auth/alumni/login', request.url);
    }
    return NextResponse.redirect(loginUrl);
  }

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret');
    const { payload } = await jose.jwtVerify(token, secret);
    const userRole = payload.role as string;

    // Route guards
    if (pathname.startsWith('/dashboard/officer') && userRole !== 'officer') {
      return NextResponse.redirect(new URL(`/dashboard/${userRole}`, request.url));
    }
    
    if (pathname.startsWith('/dashboard/student') && userRole !== 'student') {
      return NextResponse.redirect(new URL(`/dashboard/${userRole}`, request.url));
    }

    if (pathname.startsWith('/dashboard/alumni') && userRole !== 'alumni') {
      return NextResponse.redirect(new URL(`/dashboard/${userRole}`, request.url));
    }

    return NextResponse.next();
  } catch (error) {
    // Invalid or expired token
    const response = NextResponse.redirect(new URL('/auth/student/login', request.url));
    response.cookies.delete('session');
    return response;
  }
}

export const config = {
  matcher: ['/dashboard/:path*']
};
