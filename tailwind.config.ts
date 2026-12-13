import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: { DEFAULT: '#490E17', deep: '#3A0B12', soft: '#5C1A24' },
        ivory: '#F2EAE1',
        champagne: '#C5A16B',
        raspberry: '#C52D62',
        blush: '#D8AFB8',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        script: ['var(--font-script)', 'cursive'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { label: '0.22em' },
    },
  },
  plugins: [],
};
export default config;
