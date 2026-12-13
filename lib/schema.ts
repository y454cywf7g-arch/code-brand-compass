import { z } from 'zod';
import { QUESTIONS, COMPLEMENTARY, STAGES } from './methodology.ts';
import { SECTORS } from './recommendations.ts';

const opt = (key: string) => COMPLEMENTARY.find((c) => c.key === key)!.options.map((o) => o.value) as [string, ...string[]];

export const registrationSchema = z.object({
  fullName: z.string().trim().min(3, 'Ingresá tu nombre y apellido').max(120),
  email: z.string().trim().toLowerCase().email('Revisá tu correo electrónico').max(160),
  profession: z.string().trim().min(2, 'Contanos tu profesión o actividad').max(120),
  sector: z.enum(SECTORS.map((s) => s.value) as [string, ...string[]], { errorMap: () => ({ message: 'Elegí un sector' }) }),
  city: z.string().trim().max(80).optional().or(z.literal('')),
  social: z.string().trim().max(160).optional().or(z.literal('')),
  whatsapp: z.string().trim().regex(/^[+\d\s()-]{0,24}$/, 'Revisá el número').optional().or(z.literal('')),
  goal: z.string().trim().min(3, 'Contanos tu objetivo principal').max(300),
  stage: z.enum(STAGES.map((s) => s.value) as [string, ...string[]], { errorMap: () => ({ message: 'Elegí tu etapa actual' }) }),
  consentProcessing: z.literal(true, { errorMap: () => ({ message: 'Necesitamos tu autorización para procesar el diagnóstico' }) }),
  consentMarketing: z.boolean().default(false),
  consentAnalytics: z.boolean().default(false),
});

const answersShape = Object.fromEntries(QUESTIONS.map((q) => [q.id, z.number().int().min(1).max(5)]));

export const submissionSchema = z.object({
  registration: registrationSchema,
  answers: z.object(answersShape),
  complementary: z.object({
    difficulty: z.enum(opt('difficulty')).optional(),
    goal6m: z.enum(opt('goal6m')).optional(),
    channels: z.array(z.enum(opt('channels'))).max(10).optional(),
    ads: z.enum(opt('ads')).optional(),
    opportunities: z.enum(opt('opportunities')).optional(),
    barrier: z.enum(opt('barrier')).optional(),
    time: z.enum(opt('time')).optional(),
    offer: z.enum(opt('offer')).optional(),
    leadSystem: z.enum(opt('leadSystem')).optional(),
    measure: z.enum(opt('measure')).optional(),
    // Propuesta de valor: respuestas cortas escritas por la persona
    valueAudience: z.string().trim().max(160).optional(),
    valueOutcome: z.string().trim().max(160).optional(),
    valueEdge: z.string().trim().max(160).optional(),
  }),
  source: z.object({
    event: z.string().regex(/^[a-z0-9-]{2,60}$/).optional(),
    utm_source: z.string().max(120).optional(),
    utm_medium: z.string().max(120).optional(),
    utm_campaign: z.string().max(120).optional(),
  }).default({}),
  clientId: z.string().uuid(), // idempotencia: reintentos no duplican registros
  website: z.string().max(0).optional(), // honeypot anti-spam
});

export type Registration = z.infer<typeof registrationSchema>;
export type Submission = z.infer<typeof submissionSchema>;
