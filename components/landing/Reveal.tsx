'use client';
import { useReveal } from '@/lib/useReveal';

/** Entrada suave al hacer scroll, una sola vez. */
export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }: { children: React.ReactNode; delay?: number; className?: string; as?: any }) {
  const [ref, visible] = useReveal<HTMLDivElement>(0.15);
  return <Tag ref={ref} className={`reveal ${visible ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</Tag>;
}
