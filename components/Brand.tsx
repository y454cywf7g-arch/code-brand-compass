'use client';
import { useEffect, useRef, useState } from 'react';

/** Detecta imágenes que fallaron antes de la hidratación (onError no llega a dispararse). */
function useImgFallback() {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { const i = ref.current; if (i && i.complete && i.naturalWidth === 0) setFailed(true); }, []);
  return { ref, failed, setFailed };
}
import Link from 'next/link';
import { site } from '@/lib/site';

/** Sello de ANA CODE: usa el archivo original si existe; si no, un wordmark tipográfico provisional. */
export function Seal({ tone = 'ivory', className = '' }: { tone?: 'ivory' | 'burgundy'; className?: string }) {
  const { ref, failed, setFailed } = useImgFallback();
  const c = tone === 'ivory' ? 'text-ivory' : 'text-burgundy';
  if (!failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <span className={`inline-flex items-center gap-3 ${className}`}>
        <img ref={ref} src={site.seal} alt="" className="h-11 w-11" onError={() => setFailed(true)} />
        <span className={`font-serif text-lg tracking-[0.28em] ${c}`}>ANA&nbsp;CODE</span>
      </span>
    );
  }
  return (
    <span className={`font-serif text-lg tracking-[0.28em] ${c} ${className}`} aria-label="ANA CODE">ANA&nbsp;CODE</span>
  );
}

export function Header({ tone = 'ivory' }: { tone?: 'ivory' | 'burgundy' }) {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-10">
      <Link href="/" aria-label="Inicio"><Seal tone={tone} /></Link>
      <span className={`label hidden sm:inline ${tone === 'ivory' ? 'text-champagne' : 'text-burgundy/70'}`}>{site.product}</span>
    </header>
  );
}

export function AnaPhoto({ className = '' }: { className?: string }) {
  const { ref, failed, setFailed } = useImgFallback();
  if (failed) {
    return (
      <div className={`flex aspect-[4/5] items-center justify-center border border-champagne/60 bg-burgundy text-center ${className}`}>
        <span className="label px-6 text-champagne/80">Espacio para la fotografía original de Ana</span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={site.photo} alt="Ana, fundadora de ANA CODE" className={`aspect-[4/5] w-full object-cover ${className}`} onError={() => setFailed(true)} />;
}
