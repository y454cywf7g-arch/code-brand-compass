'use client';
import { site } from '@/lib/site';
import { useReveal } from '@/lib/useReveal';

/** Sello de ANA CODE: se estampa una sola vez al entrar en pantalla, con anillo y brillo. Respeta movimiento reducido. */
export function SealStamp({ size = 120, className = '', loop = false }: { size?: number; className?: string; loop?: boolean }) {
  const [ref, visible] = useReveal<HTMLSpanElement>(0.4);
  return (
    <span ref={ref} className={`relative inline-block aspect-square ${loop && visible ? 'seal-breathe' : ''} ${className}`} style={{ width: size, height: size }}>
      <span aria-hidden className={`absolute inset-0 rounded-full border border-champagne ${visible ? (loop ? 'seal-ring seal-ring-loop' : 'seal-ring') : 'opacity-0'}`} />
      <span className={`seal-hover relative block h-full w-full ${visible ? 'seal-stamp' : 'opacity-0'}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={site.seal} alt="Sello ANA CODE" width={size} height={size} className="h-full w-full select-none" draggable={false} />
        {visible && <span className={loop ? 'seal-shine seal-shine-loop' : 'seal-shine'} aria-hidden />}
      </span>
    </span>
  );
}
