import { NextResponse } from 'next/server';
import { createSession } from '@/lib/auth';

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const email = String(body?.email ?? '').trim().toLowerCase();
  const password = String(body?.password ?? '');
  if (!email || !password) return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });

  const okEmail = (process.env.EDITOR_EMAIL || 'editor@example.test').toLowerCase();
  const okPassword = process.env.EDITOR_PASSWORD || 'demo-pass-123';
  if (email !== okEmail || password !== okPassword) {
    return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 });
  }
  await createSession();
  return NextResponse.json({ ok: true });
}
