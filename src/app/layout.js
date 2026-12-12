import './globals.css';
import Nav from '@/components/Nav';

export const metadata = {
  title: 'Harbor & Pine Knowledge Base',
  description: 'Prototype knowledge base with tagged articles and search. Fictional content only.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main className="wrap">{children}</main>
        <footer className="foot">Prototype with fictional content only.</footer>
      </body>
    </html>
  );
}
