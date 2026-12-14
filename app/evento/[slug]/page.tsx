import { diagnosticState } from '@/lib/server/settings';
import { notFound } from 'next/navigation';
import { Landing } from '@/components/landing/Landing';
import { adminDb } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

async function getEvent(slug: string) {
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) return null;
  const db = adminDb();
  if (!db) return { slug, name: undefined as string | undefined }; // sin base configurada: landing genérica con el slug
  const { data } = await db.from('events').select('slug, name, active').eq('slug', slug).maybeSingle();
  if (!data || !data.active) return null;
  return { slug: data.slug, name: data.name as string | undefined };
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const e = await getEvent(params.slug);
  return { title: e?.name ? `${e.name} · CODE Brand Compass by ANA CODE` : 'CODE Brand Compass by ANA CODE' };
}

export default async function EventPage({ params }: { params: { slug: string } }) {
  const e = await getEvent(params.slug);
  if (!e) notFound();
  const { open } = await diagnosticState();
  return <Landing eventName={e.name} eventSlug={e.slug} closed={!open} />;
}
