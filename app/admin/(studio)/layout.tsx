import Link from 'next/link';
import { requireAdmin } from '@/lib/server/auth';
import { signOut } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ANA CODE Studio — CODE Intelligence', robots: { index: false, follow: false } };

const NAV = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/participantes', label: 'Participantes' },
  { href: '/admin/crm', label: 'CRM' },
  { href: '/admin/eventos', label: 'Eventos y QR' },
];

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-screen bg-ivory text-burgundy">
      <header className="bg-burgundy text-ivory">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <Link href="/admin" className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/sello.png" alt="" className="h-9 w-9" />
            <span><span className="block font-serif text-lg leading-none">ANA CODE Studio</span><span className="label text-champagne">CODE Intelligence</span></span>
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm" aria-label="Studio">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="px-3 py-2 hover:text-champagne">{n.label}</Link>)}
          </nav>
          <form action={signOut} className="flex items-center gap-3 text-xs text-ivory/70">
            <span className="hidden sm:inline">{admin.email}</span>
            <button className="border border-champagne/50 px-3 py-1.5 hover:bg-champagne hover:text-burgundy">Salir</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8">{children}</main>
    </div>
  );
}
