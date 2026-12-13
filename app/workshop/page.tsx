import Link from 'next/link';
import { Header } from '@/components/Brand';
import { adminDb } from '@/lib/server/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Workshops — ANA CODE' };

export default async function Workshop() {
  const db = adminDb();
  const { data: events } = db ? await db.from('events').select('slug, name, starts_at, description').eq('active', true).order('starts_at', { ascending: true }) : { data: [] as any[] };
  return (
    <main className="min-h-screen bg-burgundy text-ivory">
      <Header />
      <div className="mx-auto max-w-4xl px-6 pb-24 pt-6">
        <p className="label text-champagne">Workshops ANA CODE</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">Eventos</h1>
        {(events ?? []).length === 0 ? <p className="mt-8 text-ivory/70">No hay eventos publicados en este momento.</p> : (
          <ul className="mt-10 divide-y divide-champagne/30 border-y border-champagne/30">
            {(events ?? []).map((e: any) => (
              <li key={e.slug} className="py-6">
                <p className="font-serif text-2xl">{e.name}</p>
                {e.starts_at && <p className="text-sm text-champagne">{new Date(e.starts_at).toLocaleString('es-PY', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Asuncion' })}</p>}
                {e.description && <p className="mt-2 text-ivory/75">{e.description}</p>}
                <Link href={`/evento/${e.slug}`} className="label mt-3 inline-block text-champagne underline">Ir al Brand Compass del evento →</Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
