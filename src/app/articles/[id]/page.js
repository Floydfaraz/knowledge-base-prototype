import Link from 'next/link';
import { notFound } from 'next/navigation';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import Article from '@/models/Article';
import { isEditor } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ArticlePage({ params }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDB();
  const a = await Article.findById(id).lean();
  if (!a || (a.status !== 'published' && !(await isEditor()))) notFound();

  return (
    <article className="article">
      <Link href="/" className="muted">← Back to search</Link>
      <h1>{a.title}</h1>
      <div className="meta">
        {a.tags.map((t) => <span key={t} className="tag">{t}</span>)}
        {a.status === 'draft' && <span className="badge">Draft</span>}
        <span className="muted">Updated {new Date(a.updatedAt).toLocaleDateString('en-GB')}</span>
      </div>
      <p className="body">{a.body}</p>
    </article>
  );
}
