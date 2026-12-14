'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin, audit, sessionClient } from '@/lib/server/auth';
import { adminDb } from '@/lib/server/db';
import { CRM_STATUSES } from '@/lib/server/studio';

const uuid = z.string().uuid();

export async function addNote(form: FormData) {
  const admin = await requireAdmin();
  const pid = uuid.parse(form.get('participantId'));
  const body = z.string().trim().min(1).max(4000).parse(form.get('body'));
  const kind = z.enum(['nota', 'contacto', 'reunion', 'propuesta']).parse(form.get('kind') ?? 'nota');
  await adminDb()!.from('lead_notes').insert({ participant_id: pid, author_email: admin.email, kind, body });
  revalidatePath(`/admin/participantes/${pid}`);
}

export async function updateFollowUp(form: FormData) {
  const admin = await requireAdmin();
  const pid = uuid.parse(form.get('participantId'));
  const status = z.enum(CRM_STATUSES.map((s) => s.value) as [string, ...string[]]).parse(form.get('status'));
  const nextAction = z.string().trim().max(300).parse(form.get('nextAction') ?? '');
  const nextAt = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal('')).parse(form.get('nextActionAt') ?? '');
  const db = adminDb()!;
  const { data: before } = await db.from('participants').select('crm_status').eq('id', pid).single();
  await db.from('participants').update({ crm_status: status, next_action: nextAction || null, next_action_at: nextAt || null }).eq('id', pid);
  if (before && before.crm_status !== status) {
    await db.from('lead_notes').insert({ participant_id: pid, author_email: admin.email, kind: 'estado', body: `Estado: ${before.crm_status} → ${status}` });
  }
  await audit(admin.email, 'crm_update', pid);
  revalidatePath(`/admin/participantes/${pid}`); revalidatePath('/admin/crm'); revalidatePath('/admin');
}

export async function moveStatus(form: FormData) {
  const admin = await requireAdmin();
  const pid = uuid.parse(form.get('participantId'));
  const status = z.enum(CRM_STATUSES.map((s) => s.value) as [string, ...string[]]).parse(form.get('status'));
  const db = adminDb()!;
  const { data: before } = await db.from('participants').select('crm_status').eq('id', pid).single();
  await db.from('participants').update({ crm_status: status }).eq('id', pid);
  if (before && before.crm_status !== status) await db.from('lead_notes').insert({ participant_id: pid, author_email: admin.email, kind: 'estado', body: `Estado: ${before.crm_status} → ${status}` });
  revalidatePath('/admin/crm');
}

export async function anonymizeParticipant(form: FormData) {
  const admin = await requireAdmin();
  if (admin.role !== 'owner') throw new Error('Solo la propietaria puede anonimizar.');
  const pid = uuid.parse(form.get('participantId'));
  const db = adminDb()!;
  await db.from('participants').update({
    email: `anonimizado+${pid}@invalid`, full_name: 'Participante anonimizado', city: null, social: null, whatsapp: null,
    goal: '—', anonymized_at: new Date().toISOString(),
  }).eq('id', pid);
  await db.from('lead_notes').delete().eq('participant_id', pid);
  await audit(admin.email, 'participant_anonymized', pid);
  revalidatePath('/admin');
  redirect('/admin/participantes');
}

export async function createEvent(form: FormData) {
  const admin = await requireAdmin();
  const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,60}$/, 'Usá minúsculas, números y guiones').parse(form.get('slug'));
  const name = z.string().trim().min(2).max(160).parse(form.get('name'));
  const startsAt = z.string().or(z.literal('')).parse(form.get('startsAt') ?? '');
  const description = z.string().trim().max(1000).parse(form.get('description') ?? '');
  const { error } = await adminDb()!.from('events').insert({ slug, name, starts_at: startsAt || null, description: description || null });
  if (error) throw new Error(error.message.includes('duplicate') ? 'Ya existe un evento con ese slug.' : error.message);
  await audit(admin.email, 'event_created', slug);
  revalidatePath('/admin/eventos');
}

export async function updateEvent(form: FormData) {
  const admin = await requireAdmin();
  const id = uuid.parse(form.get('id'));
  const name = z.string().trim().min(2).max(160).parse(form.get('name'));
  const startsAt = z.string().or(z.literal('')).parse(form.get('startsAt') ?? '');
  const description = z.string().trim().max(1000).parse(form.get('description') ?? '');
  const active = form.get('active') === 'on';
  await adminDb()!.from('events').update({ name, starts_at: startsAt || null, description: description || null, active }).eq('id', id);
  await audit(admin.email, 'event_updated', id);
  revalidatePath('/admin/eventos');
}

export async function signOut() {
  await sessionClient().auth.signOut();
  redirect('/admin/login');
}

/** Abre o pone en pausa el diagnóstico público. Al cerrar, los diagnósticos ya completados se siguen guardando 24 h. */
export async function setDiagnosticOpen(form: FormData) {
  const admin = await requireAdmin();
  const open = z.enum(['true', 'false']).parse(form.get('open')) === 'true';
  const message = z.string().trim().max(280).parse(form.get('message') ?? '');
  const value = open ? { open: true } : { open: false, closedAt: new Date().toISOString(), message: message || null };
  const { error } = await adminDb()!.from('app_settings').upsert({ key: 'diagnostic', value, updated_at: new Date().toISOString() });
  if (error) throw new Error('No se pudo guardar el estado del diagnóstico. ¿Está creada la tabla app_settings?');
  await audit(admin.email, open ? 'diagnostic_open' : 'diagnostic_close');
  revalidatePath('/'); revalidatePath('/diagnostico'); revalidatePath('/admin');
}
