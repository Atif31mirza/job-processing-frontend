import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  const { name, value } = await request.json();

  if (!name || typeof name !== 'string') {
    return NextResponse.json({ success: false, error: { code: 'BAD_REQUEST', message: 'Cookie name is required' } }, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set({
    name,
    value: String(value),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return NextResponse.json({ success: true });
}
