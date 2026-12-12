import { NextResponse } from 'next/server';
import { connectDB, ser } from '@/lib/db';
import Article from '@/models/Article';
import { isEditor } from '@/lib/auth';
import { validate } from '@/lib/schema';

export const dynamic = 'force-dynamic';
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Public: published articles only. Editors may pass ?all=1 to include drafts.
export async function GET(req) {
  try {
    await connectDB();
    const sp = new URL(req.url).searchParams;
    const q = (sp.get('q') || '').trim().slice(0, 100);
    const tag = (sp.get('tag') || '').trim().toLowerCase().slice(0, 24);
    const includeDrafts = sp.get('all') === '1' && (await isEditor());

    const filter = includeDrafts ? {} : { status: 'published' };
    if (tag) filter.tags = tag;
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ title: rx }, { body: rx }, { tags: rx }];
    }
    const [articles, tags] = await Promise.all([
      Article.find(filter).sort({ updatedAt: -1 }).limit(50).lean(),
      Article.distinct('tags', { status: 'published' }),
    ]);
    return NextResponse.json({ articles: articles.map(ser), tags: tags.sort() });
  } catch {
    return NextResponse.json({ error: 'Could not load articles.' }, { status: 500 });
  }
}

export async function POST(req) {
  if (!(await isEditor())) return NextResponse.json({ error: 'Editor login required.' }, { status: 401 });
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
  const { data, fields } = validate(body ?? {});
  if (fields) return NextResponse.json({ error: 'Validation failed.', fields }, { status: 400 });
  try {
    await connectDB();
    const created = await Article.create(data);
    return NextResponse.json(ser(created.toObject()), { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not save the article.' }, { status: 500 });
  }
}
