import type { Metadata } from 'next';
import Link from 'next/link';
import Flow from './Flow';
import { diagnosticState } from '@/lib/server/settings';
import { Header } from '@/components/Brand';
import { SealStamp } from '@/components/landing/SealStamp';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Mi diagnóstico — CODE Brand Compass · ANA CODE' };
export const dynamic = 'force-dynamic';

export default async function Page() {
  const state = await diagnosticState();
  if (state.open) return <Flow />;
  return (
    <main className="min-h-screen bg-burgundy text-ivory">
      <Header />
      <section className="mx-auto max-w-xl px-6 pb-24 pt-10 text-center">
        <SealStamp size={120} loop />
        <p className="label mt-10 text-champagne">CODE Brand Compass</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">El diagnóstico está <span className="font-script text-5xl text-champagne md:text-6xl">en pausa</span>.</h1>
        <p className="mx-auto mt-6 max-w-md leading-relaxed text-ivory/75">
          {state.message || 'CODE Brand Compass se habilita en los workshops y encuentros de ANA CODE. Seguinos para enterarte de la próxima fecha.'}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <a href={site.instagram} target="_blank" rel="noreferrer" className="btn-primary">Seguir a ANA CODE <span aria-hidden>→</span></a>
          <Link href="/resultados" className="btn-ghost text-ivory/80">Ver mi resultado anterior</Link>
        </div>
      </section>
    </main>
  );
}
