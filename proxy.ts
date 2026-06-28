import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const AUTH_COOKIE = 'auth-token';
const OTP_COOKIE = 'otp-pending';

export function proxy(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const otpPending = request.cookies.get(OTP_COOKIE)?.value;
  const { pathname } = request.nextUrl;

  // OTP verify page: requires an active OTP flow (otp-pending cookie set after signup/forgot-password)
  if (pathname.startsWith('/auth/verify-otp')) {
    if (token) return NextResponse.redirect(new URL('/dashboard', request.url));
    if (!otpPending) return NextResponse.redirect(new URL('/auth/login', request.url));
    return NextResponse.next();
  }

  // Protected routes → redirect unauthenticated users to login
  if (pathname.startsWith('/dashboard') && !token) {
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Auth pages + root → redirect authenticated users to dashboard
  if ((pathname === '/' || pathname.startsWith('/auth')) && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/auth/:path*', '/'],
};
