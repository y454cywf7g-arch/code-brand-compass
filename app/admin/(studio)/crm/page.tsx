import Link from 'next/link';
import { loadRows, latestPerParticipant, CRM_STATUSES } from '@/lib/server/studio';
import { moveStatus } from '../../actions';
import { fmt, DIM, OppBadge, fdate } from '@/components/studio/ui';
import { COMPLEMENTARY } from '@/lib/methodology';

const goalLabel = Object.fromEntries(COMPLEMENTARY.find((c) => c.key === 'goal6m')!.options.map((o) => [o.value, o.label]));

export default async function CRM() {
  const people = latestPerParticipant(await loadRows());
  return (
    <div>
      <p className="label text-burgundy/60">CODE Intelligence</p>
      <h1 className="font-serif text-4xl">CRM</h1>
      <p className="mt-2 max-w-2xl text-sm text-burgundy/70">La prioridad comercial se basa en interés explícito y necesidades declaradas. Un Brand Compass Score bajo no implica mayor potencial comercial.</p>
      <div className="mt-6 flex gap-4 overflow-x-auto pb-6">
        {CRM_STATUSES.map((s) => {
          const col = people.filter((p) => p.crmStatus === s.value);
          return (
            <section key={s.value} className="w-72 shrink-0 border-t-2 border-burgundy bg-[#EDE3D8] p-3">
              <h2 className="flex justify-between text-xs font-medium uppercase tracking-wide"><span>{s.label}</span><span>{col.length}</span></h2>
              <ul className="mt-3 space-y-2">
                {col.length === 0 && <li className="text-xs text-burgundy/50">Sin participantes.</li>}
                {col.map((p) => (
                  <li key={p.participantId} className="bg-ivory p-3 text-sm shadow-[0_1px_0_rgba(73,14,23,0.15)]">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/admin/participantes/${p.participantId}`} className="font-medium hover:underline">{p.name}</Link>
                      <OppBadge level={p.opportunity.level} />
                    </div>
                    <p className="text-xs text-burgundy/60">{p.profession}</p>
                    <p className="mt-1 text-xs">Objetivo: {goalLabel[p.complementary.goal6m] ?? p.goal}</p>
                    <p className="text-xs text-burgundy/60">Brand Compass Score {fmt(p.index)} · prioridad {DIM[p.priority]} · {fdate(p.createdAt)}</p>
                    {p.nextAction && <p className="mt-1 text-xs">Próxima acción: {p.nextAction}</p>}
                    <form action={moveStatus} className="mt-2 flex gap-1">
                      <input type="hidden" name="participantId" value={p.participantId} />
                      <select name="status" defaultValue={p.crmStatus} aria-label="Mover a" className="flex-1 border border-burgundy/20 bg-ivory px-1 py-1 text-xs">{CRM_STATUSES.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
                      <button className="bg-burgundy px-2 text-xs text-ivory">Mover</button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
