'use client';
import { themeColors, font, type Theme } from '@/lib/tokens';
import { useReveal, prefersReducedMotion } from '@/lib/useReveal';
import type { DimensionKey } from '@/lib/methodology';

const NAMES: Record<DimensionKey, string> = { C: 'Claridad', O: 'Origen', D: 'Diferencial', E: 'Expresión' };

interface Props {
  scores: Record<DimensionKey, number>;
  interpretations?: Partial<Record<DimensionKey, string>>;
  theme?: Theme;
  priority?: DimensionKey;
}

export function DimensionProgress({ scores, interpretations, theme = 'ivory', priority }: Props) {
  const c = themeColors(theme);
  const [ref, visible] = useReveal<HTMLUListElement>();
  const on = visible || prefersReducedMotion();
  return (
    <ul ref={ref} className="space-y-7" style={{ fontFamily: font.sans }}>
      {(['C', 'O', 'D', 'E'] as DimensionKey[]).map((k) => (
        <li key={k}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="flex items-baseline gap-3">
              <span style={{ fontFamily: font.serif, fontSize: '1.6rem', color: c.accent, lineHeight: 1 }}>{k}</span>
              <span className="text-xs uppercase tracking-label" style={{ color: c.fg }}>{NAMES[k]}{priority === k ? ' · prioridad' : ''}</span>
            </span>
            <span style={{ fontFamily: font.serif, fontSize: '1.25rem', color: c.fg }}>{scores[k].toLocaleString('es-PY', { maximumFractionDigits: 2 })}</span>
          </div>
          <div className="mt-2 h-[3px] w-full" style={{ background: c.track }} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={scores[k]} aria-label={NAMES[k]}>
            <div className="h-full" style={{ width: on ? `${scores[k]}%` : 0, background: theme === 'burgundy' ? c.accent : '#490E17', transition: 'width 1s cubic-bezier(.22,.8,.24,1)' }} />
          </div>
          {interpretations?.[k] && <p className="mt-2 text-sm leading-relaxed" style={{ color: c.muted }}>{interpretations[k]}</p>}
        </li>
      ))}
    </ul>
  );
}
