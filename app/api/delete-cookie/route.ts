import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  const { name } = await request.json();

  if (!name || typeof name !== 'string') {
    return NextResponse.json({ success: false, error: { code: 'BAD_REQUEST', message: 'Cookie name is required' } }, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.delete(name);

  return NextResponse.json({ success: true });
}
