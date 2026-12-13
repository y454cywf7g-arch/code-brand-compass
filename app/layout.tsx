import type { Metadata, Viewport } from 'next';
import '@fontsource/dm-serif-display/400.css';
import '@fontsource/dm-serif-display/400-italic.css';
import '@fontsource/allura/400.css';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import './globals.css';
import { SyncAgent } from '@/components/SyncAgent';

export const metadata: Metadata = {
  title: 'CODE Brand Compass by ANA CODE — Diagnóstico estratégico de marca personal',
  description: 'Descubrí tu punto de partida, reconocé tu diferencial y definí la dirección estratégica de tu marca personal. Incluye tu Brand Compass Score, Brand DNA y Brand Roadmap.',
  openGraph: { title: 'CODE Brand Compass by ANA CODE', description: 'Identity. Direction. Positioning. Autodiagnóstico estratégico de marca personal.', images: ['/brand/ana.jpg'] },
};
export const viewport: Viewport = { themeColor: '#490E17', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}<SyncAgent /></body>
    </html>
  );
}
