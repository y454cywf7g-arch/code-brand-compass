import QRCode from 'qrcode';
import { currentAdmin } from '@/lib/server/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** QR del evento: código oscuro sobre fondo claro, zona de silencio, apto para proyectar. Sin datos personales. */
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  if (!(await currentAdmin())) return new Response('No autorizado', { status: 401 });
  if (!/^[a-z0-9-]{2,60}$/.test(params.slug)) return new Response('Slug inválido', { status: 400 });
  const u = new URL(req.url);
  const base = ((process.env.NEXT_PUBLIC_SITE_URL || 'https://code-brand-compass.vercel.app') ?? `${u.protocol}//${u.host}`).replace(/\/$/, '');
  const target = `${base}/evento/${params.slug}`;
  const opts = { errorCorrectionLevel: 'M' as const, margin: 4, color: { dark: '#2A070D', light: '#FFFFFF' } };
  if (u.searchParams.get('format') === 'png') {
    const buf = await QRCode.toBuffer(target, { ...opts, width: 1600 });
    return new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'private, no-store' } });
  }
  const svg = await QRCode.toString(target, { ...opts, type: 'svg' });
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'private, no-store' } });
}
