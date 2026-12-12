'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

export default function Dashboard() {
  const router = useRouter();
  const [items, setItems] = useState(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const me = await fetch('/api/auth/me').then((r) => r.json()).catch(() => ({}));
    if (!me.editor) { router.replace('/login'); return; }
    const r = await fetch('/api/articles?all=1');
    if (!r.ok) { setMsg('Could not load articles.'); return; }
    setItems((await r.json()).articles);
  }, [router]);

  useEffect(() => { load(); }, [load]);

  async function toggle(a) {
    const status = a.status === 'published' ? 'draft' : 'published';
    const r = await fetch('/api/articles/' + a.id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: a.title, body: a.body, tags: a.tags, status }) });
    if (!r.ok) { setMsg('Could not change the status.'); return; }
    setMsg(''); load();
  }

  async function remove(a) {
    if (!window.confirm('Delete "' + a.title + '"? This cannot be undone.')) return;
    const r = await fetch('/api/articles/' + a.id, { method: 'DELETE' });
    if (!r.ok) { setMsg('Could not delete the article.'); return; }
    setMsg(''); load();
  }

  return (
    <>
      <div className="row">
        <h1>Editor dashboard</h1>
        <Link className="btn" href="/editor/new">New article</Link>
      </div>
      {msg && <p className="err">{msg}</p>}
      {!items && !msg && <p className="muted">Loading…</p>}
      {items && items.length === 0 && (
        <div className="empty"><p>No articles yet. Create the first one.</p></div>
      )}
      <ul className="list">
        {items?.map((a) => (
          <li key={a.id} className="card">
            <div className="row">
              <h2>{a.title}</h2>
              <span className={'badge' + (a.status === 'published' ? ' ok' : '')}>{a.status}</span>
            </div>
            <div className="meta">{a.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
            <div className="actions">
              <Link href={'/editor/' + a.id}>Edit</Link>
              <button className="link" onClick={() => toggle(a)}>{a.status === 'published' ? 'Unpublish' : 'Publish'}</button>
              <button className="link danger" onClick={() => remove(a)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
