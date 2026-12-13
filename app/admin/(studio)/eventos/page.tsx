import { headers } from 'next/headers';
import { loadEvents } from '@/lib/server/studio';
import { createEvent, updateEvent } from '../../actions';
import { adminDb } from '@/lib/server/db';

function publicBaseUrl() {
  if ((process.env.NEXT_PUBLIC_SITE_URL || 'https://code-brand-compass.vercel.app')) return (process.env.NEXT_PUBLIC_SITE_URL || 'https://code-brand-compass.vercel.app').replace(/\/$/, '');
  const h = headers();
  return `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`;
}

export default async function Eventos() {
  const events = await loadEvents();
  const base = publicBaseUrl();
  const counts = new Map<string, number>();
  const { data } = await adminDb()!.from('assessments').select('event_id');
  for (const a of data ?? []) if (a.event_id) counts.set(a.event_id, (counts.get(a.event_id) ?? 0) + 1);
  const local = /localhost|127\.0\.0\.1/.test(base);
  const input = 'w-full border border-burgundy/25 bg-ivory px-2 py-2 text-sm';
  return (
    <div>
      <p className="label text-burgundy/60">CODE Intelligence</p>
      <h1 className="font-serif text-4xl">Eventos y QR</h1>
      {local && <p className="mt-3 border-l-2 border-raspberry pl-3 text-sm">Estás en un entorno local: el QR apuntaría a {base}. Generá el QR definitivo desde la URL pública de Vercel (o configurá NEXT_PUBLIC_SITE_URL).</p>}
      <div className="mt-8 space-y-8">
        {events.map((e: any) => {
          const url = `${base}/evento/${e.slug}`;
          return (
            <section key={e.id} className="grid gap-6 border-t border-burgundy pt-4 md:grid-cols-[1fr_220px]">
              <form action={updateEvent} className="grid gap-3 sm:grid-cols-2">
                <input type="hidden" name="id" value={e.id} />
                <label className="text-xs sm:col-span-2">Nombre<input name="name" defaultValue={e.name} className={input} required /></label>
                <label className="text-xs">Fecha y hora<input type="datetime-local" name="startsAt" defaultValue={e.starts_at ? e.starts_at.slice(0, 16) : ''} className={input} /></label>
                <label className="flex items-end gap-2 pb-2 text-xs"><input type="checkbox" name="active" defaultChecked={e.active} /> Activo</label>
                <label className="text-xs sm:col-span-2">Descripción (lugar, detalles)<textarea name="description" defaultValue={e.description ?? ''} rows={2} className={input} /></label>
                <div className="text-sm sm:col-span-2"><span className="text-xs text-burgundy/60">Enlace del evento</span><br /><a href={url} className="break-all underline" target="_blank">{url}</a></div>
                <p className="text-xs text-burgundy/60 sm:col-span-2">Slug: {e.slug} · Diagnósticos: {counts.get(e.id) ?? 0}</p>
                <div><button className="bg-burgundy px-4 py-2 text-sm text-ivory">Guardar cambios</button></div>
              </form>
              <div className="text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/admin/qr/${e.slug}?format=svg`} alt={`QR de ${e.name}`} className="mx-auto w-48 bg-white p-2" />
                <p className="mt-2 break-all text-[11px] text-burgundy/70">{url.replace(/^https?:\/\//, '')}</p>
                <div className="mt-2 flex justify-center gap-3 text-sm"><a className="underline" href={`/admin/qr/${e.slug}?format=png`} download={`qr-${e.slug}.png`}>PNG</a><a className="underline" href={`/admin/qr/${e.slug}?format=svg`} download={`qr-${e.slug}.svg`}>SVG</a></div>
              </div>
            </section>
          );
        })}
      </div>
      <section className="mt-12 border-t border-burgundy pt-4">
        <h2 className="font-serif text-2xl">Nuevo evento</h2>
        <form action={createEvent} className="mt-3 grid max-w-2xl gap-3 sm:grid-cols-2">
          <label className="text-xs">Nombre<input name="name" required className={input} /></label>
          <label className="text-xs">Slug (para la URL)<input name="slug" required pattern="[a-z0-9-]{2,60}" placeholder="workshop-2" className={input} /></label>
          <label className="text-xs">Fecha y hora<input type="datetime-local" name="startsAt" className={input} /></label>
          <label className="text-xs sm:col-span-2">Descripción<textarea name="description" rows={2} className={input} /></label>
          <div><button className="bg-burgundy px-4 py-2 text-sm text-ivory">Crear evento</button></div>
        </form>
      </section>
    </div>
  );
}
