import { NextResponse } from 'next/server';
import { isEditor } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ editor: await isEditor() });
}
