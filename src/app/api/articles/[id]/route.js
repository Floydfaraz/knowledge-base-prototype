import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB, ser } from '@/lib/db';
import Article from '@/models/Article';
import { isEditor } from '@/lib/auth';
import { validate } from '@/lib/schema';

export const dynamic = 'force-dynamic';
const notFound = () => NextResponse.json({ error: 'Article not found.' }, { status: 404 });

export async function GET(_req, { params }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return notFound();
  await connectDB();
  const a = await Article.findById(id).lean();
  // Drafts are hidden from everyone except editors.
  if (!a || (a.status !== 'published' && !(await isEditor()))) return notFound();
  return NextResponse.json(ser(a));
}

export async function PUT(req, { params }) {
  if (!(await isEditor())) return NextResponse.json({ error: 'Editor login required.' }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return notFound();
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
  const { data, fields } = validate(body ?? {});
  if (fields) return NextResponse.json({ error: 'Validation failed.', fields }, { status: 400 });
  await connectDB();
  const updated = await Article.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  return updated ? NextResponse.json(ser(updated)) : notFound();
}

export async function DELETE(_req, { params }) {
  if (!(await isEditor())) return NextResponse.json({ error: 'Editor login required.' }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return notFound();
  await connectDB();
  const removed = await Article.findByIdAndDelete(id).lean();
  return removed ? NextResponse.json({ ok: true }) : notFound();
}
