'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Home() {
  const [q, setQ] = useState('');
  const [tag, setTag] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const p = new URLSearchParams();
        if (q.trim()) p.set('q', q.trim());
        if (tag) p.set('tag', tag);
        const r = await fetch('/api/articles?' + p);
        if (!r.ok) throw new Error();
        setData(await r.json());
        setError('');
      } catch {
        setError('Could not load articles. Please try again.');
      }
    }, 250);
    return () => clearTimeout(t);
  }, [q, tag]);

  const filtered = q.trim() || tag;

  return (
    <>
      <h1>Find an answer</h1>
      <input
        className="search"
        type="search"
        placeholder="Search published articles"
        value={q}
        maxLength={100}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Search articles"
      />
      {data?.tags?.length > 0 && (
        <div className="chips" role="group" aria-label="Filter by tag">
          {data.tags.map((t) => (
            <button key={t} className={'chip' + (tag === t ? ' on' : '')} onClick={() => setTag(tag === t ? '' : t)}>{t}</button>
          ))}
        </div>
      )}
      {error && <p className="err">{error}</p>}
      {!data && !error && <p className="muted">Loading articles…</p>}
      {data && (
        <p className="muted">{data.articles.length} {data.articles.length === 1 ? 'article' : 'articles'}</p>
      )}
      {data && data.articles.length === 0 && (
        <div className="empty">
          {filtered ? (
            <>
              <p>No published articles match your search.</p>
              <button className="btn ghost" onClick={() => { setQ(''); setTag(''); }}>Clear search</button>
            </>
          ) : (
            <p>No articles have been published yet.</p>
          )}
        </div>
      )}
      <ul className="list">
        {data?.articles.map((a) => (
          <li key={a.id} className="card">
            <Link href={'/articles/' + a.id}><h2>{a.title}</h2></Link>
            <p>{a.body.length > 160 ? a.body.slice(0, 160) + '…' : a.body}</p>
            <div className="meta">
              {a.tags.map((t) => <span key={t} className="tag">{t}</span>)}
              <span className="muted">Updated {new Date(a.updatedAt).toLocaleDateString('en-GB')}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
