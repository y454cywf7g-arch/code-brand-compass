// Design tokens centralizados — kit oficial ANA CODE.
export const color = {
  burgundy: '#490E17',
  burgundyDeep: '#3A0B12',
  ivory: '#F2EAE1',
  champagne: '#C5A16B',
  raspberry: '#C52D62',
  blush: '#D8AFB8',
} as const;

export type Theme = 'burgundy' | 'ivory';

export const themeColors = (t: Theme) =>
  t === 'burgundy'
    ? { bg: color.burgundy, fg: color.ivory, accent: color.champagne, track: 'rgba(197,161,107,0.22)', muted: 'rgba(242,234,225,0.65)' }
    : { bg: color.ivory, fg: color.burgundy, accent: color.burgundy, track: color.blush, muted: 'rgba(73,14,23,0.62)' };

export const font = {
  serif: 'var(--font-serif), "DM Serif Display", Georgia, serif',
  script: 'var(--font-script), Allura, cursive',
  sans: 'var(--font-sans), "Instrument Sans", system-ui, sans-serif',
};

// Orientación de cada dimensión en brújula y radar (grados desde el norte, sentido horario)
export const DIM_ANGLE = { C: 0, O: 90, D: 180, E: 270 } as const;
