'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Nav() {
  const path = usePathname();
  const router = useRouter();
  const [editor, setEditor] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json()).then((d) => setEditor(!!d.editor)).catch(() => setEditor(false));
  }, [path]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setEditor(false);
    router.push('/');
    router.refresh();
  }

  return (
    <header className="nav">
      <Link href="/" className="brand">Harbor &amp; Pine <span>Knowledge Base</span></Link>
      <nav>
        {editor ? (
          <>
            <Link href="/editor">Dashboard</Link>
            <button className="link" onClick={logout}>Log out</button>
          </>
        ) : (
          <Link href="/login">Editor login</Link>
        )}
      </nav>
    </header>
  );
}
