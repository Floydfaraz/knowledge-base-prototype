'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { validate } from '@/lib/schema';

const blank = { title: '', body: '', tags: '', status: 'draft' };

export default function EditorForm() {
  const { id } = useParams();
  const isNew = id === 'new';
  const router = useRouter();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const me = await fetch('/api/auth/me').then((r) => r.json()).catch(() => ({}));
      if (!me.editor) { router.replace('/login'); return; }
      if (isNew) return;
      const r = await fetch('/api/articles/' + id);
      if (!r.ok) { setMsg('Article not found.'); setLoading(false); return; }
      const a = await r.json();
      setForm({ title: a.title, body: a.body, tags: a.tags.join(', '), status: a.status });
      setLoading(false);
    })();
  }, [id, isNew, router]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    const { fields } = validate(form); // same rules as the server
    if (fields) { setErrors(fields); return; }
    setSaving(true);
    try {
      const r = await fetch(isNew ? '/api/articles' : '/api/articles/' + id, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) { router.replace('/login'); return; }
      if (!r.ok) { setErrors(d.fields || {}); setMsg(d.error || 'Could not save the article.'); return; }
      router.push('/editor');
    } catch {
      setMsg('Network error. Your entries are still here.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="muted">{msg || 'Loading…'}</p>;

  return (
    <form className="form" onSubmit={submit} noValidate>
      <h1>{isNew ? 'New article' : 'Edit article'}</h1>
      <label>Title
        <input value={form.title} onChange={set('title')} maxLength={120} aria-invalid={!!errors.title} />
        {errors.title && <span className="err">{errors.title}</span>}
      </label>
      <label>Body
        <textarea rows={9} value={form.body} onChange={set('body')} maxLength={5000} aria-invalid={!!errors.body} />
        {errors.body && <span className="err">{errors.body}</span>}
      </label>
      <label>Tags (comma separated, up to 5)
        <input value={form.tags} onChange={set('tags')} placeholder="onboarding, people" aria-invalid={!!errors.tags} />
        {errors.tags && <span className="err">{errors.tags}</span>}
      </label>
      <label>Status
        <select value={form.status} onChange={set('status')}>
          <option value="draft">Draft (hidden from readers)</option>
          <option value="published">Published</option>
        </select>
        {errors.status && <span className="err">{errors.status}</span>}
      </label>
      {msg && <p className="err">{msg}</p>}
      <div className="actions">
        <button className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save article'}</button>
        <Link href="/editor">Cancel</Link>
      </div>
    </form>
  );
}
