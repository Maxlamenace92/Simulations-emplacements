import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { password } = await req.json();
  const expected = process.env.APP_PASSWORD || 'stratus2026';
  if (password === expected) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: 'Bad password' }, { status: 401 });
}
