// Motor de resultados personalizados — reglas deterministas (sin IA).
// Cruza puntajes por dimensión con sector, objetivo, etapa, dificultad, canales,
// mentalidad y tiempo disponible. Mismo input => mismo output.

import { DIMENSIONS, type DimensionKey } from './methodology.ts';
import type { Answers, ScoreResult } from './scoring.ts';

export interface Profile {
  firstName: string;
  profession: string;
  sector: string;
  goal: string; // objetivo profesional principal (texto libre)
  stage: string;
  complementary: {
    difficulty?: string; goal6m?: string; channels?: string[]; ads?: string;
    opportunities?: string; barrier?: string; time?: string;
    offer?: string; leadSystem?: string; measure?: string;
    valueAudience?: string; valueOutcome?: string; valueEdge?: string;
  };
}

export const SECTORS = [
  { value: 'agro', label: 'Agro y agronegocios' },
  { value: 'arquitectura', label: 'Arquitectura, ingeniería y construcción' },
  { value: 'coaching', label: 'Coaching y desarrollo personal' },
  { value: 'comercio', label: 'Comercio y emprendimiento' },
  { value: 'consultoria', label: 'Consultoría y negocios' },
  { value: 'deporte', label: 'Deporte y fitness' },
  { value: 'creativo', label: 'Diseño, arte y comunicación' },
  { value: 'educacion', label: 'Educación y formación' },
  { value: 'corporativo', label: 'Ejecutivo/a en empresa' },
  { value: 'finanzas', label: 'Finanzas y contabilidad' },
  { value: 'gastronomia', label: 'Gastronomía' },
  { value: 'industria', label: 'Industria y logística' },
  { value: 'inmobiliario', label: 'Inmobiliario' },
  { value: 'legal', label: 'Legal' },
  { value: 'marketing', label: 'Marketing, publicidad y redes' },
  { value: 'medios', label: 'Medios y periodismo' },
  { value: 'moda', label: 'Moda e imagen' },
  { value: 'social', label: 'ONG e impacto social' },
  { value: 'rrhh', label: 'Recursos humanos y liderazgo' },
  { value: 'salud', label: 'Salud' },
  { value: 'bienestar', label: 'Bienestar, belleza y estética' },
  { value: 'publico', label: 'Sector público y político' },
  { value: 'tecnologia', label: 'Tecnología' },
  { value: 'turismo', label: 'Turismo y hotelería' },
  { value: 'ventas', label: 'Ventas y atención comercial' },
  { value: 'otro', label: 'Otro' },
] as const;

type Band = 'low' | 'mid' | 'high';
const band = (v: number): Band => (v < 50 ? 'low' : v < 75 ? 'mid' : 'high');

export const DIM_NAME: Record<DimensionKey, string> = { C: 'Claridad', O: 'Origen', D: 'Diferencial', E: 'Expresión' };

const INTERPRETATION: Record<DimensionKey, Record<Band, string>> = {
  C: {
    low: 'Tu marca todavía no tiene una dirección definida. Antes de comunicar más, conviene decidir qué querés construir y para quién.',
    mid: 'Tenés una idea de hacia dónde vas, pero todavía no se traduce en un mensaje que cualquiera pueda repetir.',
    high: 'Sabés qué querés construir y para quién. Esa claridad es la base para que el resto de tus decisiones sea coherente.',
  },
  O: {
    low: 'Tu historia profesional tiene más valor del que hoy estás usando. Identificar qué te sostiene te va a dar seguridad para mostrarte.',
    mid: 'Reconocés tus experiencias y valores, aunque todavía no siempre se reflejan en cómo te presentás.',
    high: 'Tu identidad profesional está clara y alineada. Es un activo que transmite confianza.',
  },
  D: {
    low: 'Hoy es difícil explicar por qué deberían elegirte a vos. La oportunidad está en convertir tu experiencia en una razón reconocible.',
    mid: 'Tenés diferenciales, pero no están lo suficientemente visibles ni respaldados con evidencia.',
    high: 'Tu diferencial está identificado y respaldado. Tu desafío es sostenerlo y hacerlo reconocible.',
  },
  E: {
    low: 'Tu valor profesional todavía no se ve. Una comunicación más intencional puede abrir oportunidades que hoy no llegan.',
    mid: 'Tenés presencia, pero falta consistencia o una estrategia que conecte la comunicación con oportunidades reales.',
    high: 'Comunicás con consistencia y dirección. Estás en condiciones de medir y amplificar.',
  },
};

const STRENGTH_TEXT: Record<DimensionKey, string> = {
  C: 'Tenés una dirección. Eso te permite decir que no a lo que no suma y concentrar esfuerzos.',
  O: 'Tu historia y tus valores sostienen tu marca: no estás construyendo desde una imagen vacía.',
  D: 'Contás con un diferencial y evidencia que lo respalda. Es tu principal argumento de elección.',
  E: 'Ya sabés comunicar. Tenés el canal abierto para llevar tu valor a más personas.',
};

const PRIORITY_HEADLINE: Record<DimensionKey, string> = {
  C: 'Definir con precisión qué querés construir y para quién',
  O: 'Convertir tu historia profesional en el sostén de tu marca',
  D: 'Construir una razón clara por la cual elegirte',
  E: 'Transformar tu valor en una presencia visible y consistente',
};

const PRIORITY_BENEFIT: Record<DimensionKey, string> = {
  C: 'Cada decisión de comunicación va a tener un propósito y vas a dejar de improvisar.',
  O: 'Vas a comunicar con más seguridad y coherencia, desde lo que realmente te respalda.',
  D: 'Las personas correctas van a entender por qué trabajar con vos y no con otra opción.',
  E: 'Tu experiencia va a empezar a generar oportunidades, no solo presencia.',
};

// Acciones por dimensión (se eligen 3, ajustadas por dificultad/barrera).
const ACTIONS: Record<DimensionKey, string[]> = {
  C: [
    'Escribir en una frase qué querés lograr con tu marca en los próximos 12 meses.',
    'Definir un público prioritario: quién es, qué necesita y dónde está.',
    'Redactar el problema que resolvés con las palabras que usaría tu cliente ideal.',
    'Revisar tus últimas publicaciones y quedarte solo con las que responden a tu objetivo.',
  ],
  O: [
    'Listar las cinco experiencias que más respaldan tu autoridad profesional.',
    'Elegir tres valores que querés que las personas asocien con tu trabajo.',
    'Escribir tu historia profesional en un párrafo, conectando el pasado con lo que ofrecés hoy.',
    'Publicar una pieza breve contando por qué hacés lo que hacés, aunque no sea perfecta.',
  ],
  D: [
    'Identificar qué hacés distinto a otros profesionales de tu sector y escribirlo en una frase.',
    'Reunir evidencias concretas: casos, resultados, formación, testimonios reales.',
    'Definir el territorio temático por el que querés ser reconocido/a.',
    'Revisar tu imagen (foto, perfil, presentación) para que refleje el nivel que querés posicionar.',
  ],
  E: [
    'Optimizar la biografía de tu canal principal con propuesta de valor y llamado a la acción.',
    'Definir tres pilares de contenido conectados con tu objetivo profesional.',
    'Establecer una frecuencia de publicación realista y sostenerla durante 4 semanas.',
    'Elegir una métrica simple (consultas, mensajes, reuniones) y registrarla cada semana.',
  ],
};

function pickActions(p: DimensionKey, profile: Profile): string[] {
  const list = [...ACTIONS[p]];
  const { barrier, difficulty } = profile.complementary;
  // Si la barrera es exposición/perfeccionismo, priorizar la acción de publicar imperfecto (O) o frecuencia realista (E)
  if ((barrier === 'exposure' || barrier === 'perfectionism') && (p === 'O' || p === 'E')) {
    const idx = p === 'O' ? 3 : 2;
    list.unshift(list.splice(idx, 1)[0]);
  }
  if (difficulty === 'conversion' && p === 'E') list.unshift(list.splice(3, 1)[0]);
  if (difficulty === 'image' && p === 'D') list.unshift(list.splice(3, 1)[0]);
  return list.slice(0, 3);
}

// Propuesta preliminar de posicionamiento por sector (borrador editable).
const POSITIONING: Record<string, { audience: string; outcome: string; through: string }> = {
  agro: { audience: 'productores y empresas del agro', outcome: 'producir y comercializar con más eficiencia', through: 'conocimiento técnico y experiencia en el campo' },
  arquitectura: { audience: 'familias y empresas', outcome: 'concretar proyectos con seguridad y buen diseño', through: 'criterio técnico y acompañamiento en cada etapa' },
  coaching: { audience: 'personas y equipos', outcome: 'desbloquear su potencial y avanzar con claridad', through: 'herramientas de desarrollo y una escucha profesional' },
  deporte: { audience: 'personas que quieren entrenar con objetivos', outcome: 'mejorar su rendimiento y su salud', through: 'planificación profesional y seguimiento cercano' },
  gastronomia: { audience: 'comensales y marcas gastronómicas', outcome: 'vivir experiencias memorables alrededor de la comida', through: 'creatividad culinaria y una identidad propia' },
  industria: { audience: 'empresas', outcome: 'operar con más eficiencia y menos costos', through: 'experiencia operativa y mejora continua' },
  marketing: { audience: 'marcas y profesionales', outcome: 'comunicar con estrategia y convertir su presencia en resultados', through: 'visión de marketing y conocimiento del canal digital' },
  medios: { audience: 'audiencias y organizaciones', outcome: 'entender lo que pasa y contar mejor sus historias', through: 'criterio periodístico y comunicación clara' },
  moda: { audience: 'personas y marcas', outcome: 'proyectar una imagen coherente con quiénes son', through: 'asesoría de imagen y sensibilidad estética' },
  social: { audience: 'comunidades y organizaciones', outcome: 'generar un impacto social sostenible', through: 'gestión de proyectos y compromiso con la causa' },
  rrhh: { audience: 'empresas y líderes', outcome: 'formar equipos comprometidos y de alto desempeño', through: 'gestión de personas y liderazgo' },
  turismo: { audience: 'viajeros y empresas del sector', outcome: 'vivir experiencias de viaje bien cuidadas', through: 'conocimiento del destino y atención de calidad' },
  ventas: { audience: 'empresas y equipos comerciales', outcome: 'vender más con procesos claros', through: 'experiencia comercial y relación con clientes' },
  salud: { audience: 'pacientes', outcome: 'cuidar su salud con confianza y acompañamiento profesional', through: 'conocimiento clínico y una atención cercana' },
  legal: { audience: 'personas y empresas', outcome: 'tomar decisiones legales con seguridad', through: 'criterio jurídico y comunicación clara' },
  inmobiliario: { audience: 'compradores e inversores', outcome: 'tomar decisiones inmobiliarias informadas', through: 'conocimiento del mercado y asesoramiento personalizado' },
  educacion: { audience: 'personas que quieren aprender y crecer', outcome: 'desarrollar nuevas capacidades con resultados concretos', through: 'experiencia pedagógica y acompañamiento' },
  consultoria: { audience: 'líderes y empresas', outcome: 'ordenar y hacer crecer sus negocios', through: 'visión estratégica y experiencia práctica' },
  finanzas: { audience: 'personas y empresas', outcome: 'tomar mejores decisiones financieras', through: 'rigor técnico y explicaciones simples' },
  tecnologia: { audience: 'organizaciones', outcome: 'resolver problemas con soluciones tecnológicas', through: 'conocimiento técnico y foco en el negocio' },
  creativo: { audience: 'marcas y personas', outcome: 'comunicar con identidad y coherencia', through: 'criterio creativo y pensamiento estratégico' },
  bienestar: { audience: 'personas que buscan sentirse mejor', outcome: 'cuidarse con criterio profesional', through: 'formación específica y una experiencia personalizada' },
  comercio: { audience: 'sus clientes', outcome: 'encontrar soluciones confiables', through: 'conocimiento del producto y atención personalizada' },
  publico: { audience: 'la ciudadanía y las instituciones', outcome: 'construir soluciones con impacto', through: 'experiencia de gestión y vocación de servicio' },
  corporativo: { audience: 'organizaciones', outcome: 'alcanzar sus objetivos estratégicos', through: 'liderazgo y experiencia en la industria' },
  otro: { audience: '[tu público prioritario]', outcome: '[el resultado que ayudás a conseguir]', through: '[tu experiencia y tu diferencial]' },
};

/** Limpia una respuesta corta para insertarla en una frase: sin punto final, sin preposición inicial repetida, minúscula inicial salvo siglas. */
function clause(raw: string | undefined, drop: RegExp) {
  let t = (raw ?? '').trim().replace(/[.;:,\s]+$/, '').replace(drop, '').trim();
  if (!t) return '';
  const firstWord = t.split(/\s/)[0];
  if (!/[A-ZÁÉÍÓÚÑ]/.test(firstWord.slice(1))) t = t.charAt(0).toLowerCase() + t.slice(1); // conserva siglas como PyMEs o ONG
  return t;
}

export function positioningDraft(profile: Profile) {
  const c = profile.complementary;
  const who = clause(c.valueAudience, /^(ayudo|acompaño)\s+/i).replace(/^a\s+/i, '');
  const what = clause(c.valueOutcome, /^(a|para)\s+/i);
  const edge = clause(c.valueEdge, /^(a través de|gracias a|con|por)\s+/i);
  // Con las respuestas propias, la frase se arma con sus palabras; la plantilla por sector queda solo como respaldo.
  if (who && what) return `Ayudo a ${who} a ${what}${edge ? `, a través de ${edge}` : ''}.`;
  const t = POSITIONING[profile.sector] ?? POSITIONING.otro;
  if (who || what || edge) return `Acompaño a ${who || t.audience} a ${what || t.outcome}, integrando ${edge || t.through}.`;
  return `Acompaño a ${t.audience} a ${t.outcome}, integrando ${t.through}.`;
}

function recommendedChannel(profile: Profile) {
  const { opportunities, channels = [] } = profile.complementary;
  const professional = ['b2b', 'employment', 'speaking', 'investment'].includes(opportunities ?? '');
  const main = professional || ['corporativo', 'consultoria', 'publico', 'tecnologia', 'legal', 'finanzas'].includes(profile.sector)
    ? 'LinkedIn' : 'Instagram';
  const uses = channels.map((c) => c.toLowerCase()).includes(main.toLowerCase());
  const why = main === 'LinkedIn'
    ? 'Las oportunidades que buscás se deciden en entornos profesionales, donde la trayectoria y la autoridad pesan más que el alcance.'
    : 'Tu público toma decisiones a partir de la confianza y la cercanía; Instagram permite mostrar criterio, proceso y personalidad.';
  const note = uses
    ? `Ya estás en ${main}: el foco no es abrir más canales sino alinear el que tenés con tu objetivo.`
    : `Hoy no usás ${main}. Antes de sumar canales, conviene empezar por uno y sostenerlo.`;
  return { main, why, note };
}

export type GrowthMode = 'organic' | 'combined' | 'ads';

export function growthRecommendation(r: ScoreResult, answers: Answers, profile: Profile) {
  const d = r.dimensions;
  const c = profile.complementary;
  const measures = (answers.q16 ?? 0) >= 4 || c.measure === 'yes';
  const hasBudget = c.ads === 'regular' || c.ads === 'regular_measured';
  const hasOffer = c.offer ? c.offer === 'yes' : (answers.q3 ?? 0) >= 4;
  const checks = [
    { label: 'Propuesta de valor clara', ok: (answers.q3 ?? 0) >= 4 },
    { label: 'Público identificado', ok: (answers.q2 ?? 0) >= 4 },
    { label: 'Oferta o servicio definido', ok: hasOffer },
    { label: 'Perfil alineado con tus objetivos', ok: (answers.q14 ?? 0) >= 4 },
    { label: 'Mensaje coherente y consistente', ok: (answers.q13 ?? 0) >= 4 },
    { label: 'Evidencia que demuestra autoridad', ok: (answers.q10 ?? 0) >= 4 },
    { label: 'Sistema para captar potenciales clientes', ok: c.leadSystem === 'yes' },
    { label: 'Capacidad para medir resultados', ok: measures },
    { label: 'Inversión publicitaria en marcha', ok: hasBudget },
  ];
  let mode: GrowthMode;
  if (d.C < 50 || d.D < 50) mode = 'organic';
  else if (hasBudget && measures && hasOffer && d.E >= 62.5) mode = 'ads';
  else mode = 'combined';

  const copy: Record<GrowthMode, { title: string; why: string; next: string }> = {
    organic: {
      title: 'Prioridad orgánica',
      why: 'Primero conviene definir tu posicionamiento y validar tus mensajes. La publicidad amplifica lo que ya existe: si el mensaje todavía no está claro, amplifica la confusión.',
      next: 'Para avanzar hacia una estrategia combinada: clarificá tu propuesta de valor y tu diferencial, y validá qué mensajes generan respuesta.',
    },
    combined: {
      title: 'Estrategia combinada',
      why: 'Tenés una propuesta con base suficiente. La publicidad puede amplificar tus contenidos más relevantes mientras el crecimiento orgánico construye confianza.',
      next: 'Para orientar la publicidad a objetivos comerciales: definí una oferta concreta, un camino de contacto y una forma de medir consultas o ventas.',
    },
    ads: {
      title: 'Publicidad orientada a objetivos',
      why: 'Contás con una oferta definida, comunicación consistente y capacidad de medir. La pauta puede orientarse a objetivos comerciales concretos.',
      next: 'Sostené la base orgánica: la confianza que construye es la que hace rendir la inversión.',
    },
  };
  return {
    mode, ...copy[mode], checks,
    note: 'El crecimiento orgánico y la publicidad cumplen funciones distintas dentro de una estrategia de marketing 360°: uno construye identidad, confianza y relaciones; la otra amplía alcance, captación y experimentación.',
  };
}

function mindsetNote(answers: Answers, profile: Profile): string | null {
  const b = profile.complementary.barrier;
  const lowSafety = (answers.q7 ?? 5) <= 2;
  if (b === 'exposure' || lowSafety)
    return 'Mostrarte no requiere sentirte completamente seguro/a. Empezá por formatos donde te sientas cómodo/a (escribir, compartir procesos) y aumentá la exposición de a poco.';
  if (b === 'perfectionism')
    return 'Una pieza publicada enseña más que diez en borrador. Definí un estándar de "suficientemente bueno" y sostené la constancia.';
  if (b === 'comparison')
    return 'Compararte con otros te aleja de tu propio territorio. Tu referencia es tu objetivo, no el ritmo de los demás.';
  if ((answers.q8 ?? 5) <= 2)
    return 'Hay una distancia entre quién sos y cómo te ves hacia afuera. Cerrar esa brecha va a hacer que comunicar sea más natural.';
  return null;
}

// ——— Plan de 30 días ———
export interface PlanTask { id: string; objective: string; task: string; expected: string; indicator: string }
export interface PlanWeek { week: number; name: string; focus: DimensionKey[]; objective: string; tasks: PlanTask[] }

const WEEK_BANK: { name: string; focus: DimensionKey[]; objective: string; tasks: Omit<PlanTask, 'id'>[] }[] = [
  {
    name: 'Definición', focus: ['C'], objective: 'Trabajar claridad estratégica, objetivos y propuesta de valor.',
    tasks: [
      { objective: 'Definir tu objetivo', task: 'Escribí tu objetivo profesional a 12 meses en una sola frase.', expected: 'Una dirección concreta para decidir qué comunicar.', indicator: 'Frase escrita y revisada.' },
      { objective: 'Elegir tu público', task: 'Describí a tu cliente o interlocutor ideal: quién es, qué necesita, qué le preocupa.', expected: 'Un público prioritario definido.', indicator: 'Ficha de público completa.' },
      { objective: 'Redactar tu propuesta de valor', task: 'Editá el borrador de posicionamiento de este informe hasta que suene a vos.', expected: 'Una propuesta que podés decir en voz alta.', indicator: 'Propuesta validada con 2 personas de confianza.' },
    ],
  },
  {
    name: 'Identidad y diferencial', focus: ['O', 'D'], objective: 'Identificar experiencias, autoridad, fortalezas, territorio y percepción deseada.',
    tasks: [
      { objective: 'Mapear tu autoridad', task: 'Listá las 5 experiencias y logros que más respaldan tu trabajo.', expected: 'Evidencia ordenada para comunicar.', indicator: 'Lista de 5 evidencias.' },
      { objective: 'Definir tu territorio', task: 'Elegí el tema por el que querés ser reconocido/a y tres subtemas.', expected: 'Un territorio profesional claro.', indicator: 'Territorio y subtemas escritos.' },
      { objective: 'Revisar tu imagen', task: 'Evaluá foto, perfil y presentación: ¿reflejan el nivel que querés posicionar?', expected: 'Lista de ajustes de imagen priorizados.', indicator: 'Al menos 1 ajuste aplicado.' },
    ],
  },
  {
    name: 'Comunicación', focus: ['E'], objective: 'Optimizar perfil profesional, mensaje y contenidos.',
    tasks: [
      { objective: 'Optimizar tu perfil', task: 'Reescribí la biografía de tu canal principal con propuesta de valor y llamado a la acción.', expected: 'Un perfil que explica qué hacés y cómo contactarte.', indicator: 'Biografía actualizada.' },
      { objective: 'Definir pilares', task: 'Definí 3 pilares de contenido conectados con tu territorio.', expected: 'Un criterio para decidir qué publicar.', indicator: '3 pilares escritos con 2 ideas cada uno.' },
      { objective: 'Publicar con intención', task: 'Publicá al menos una pieza que demuestre criterio profesional, no solo disponibilidad.', expected: 'Primera señal de autoridad visible.', indicator: 'Pieza publicada.' },
    ],
  },
  {
    name: 'Posicionamiento', focus: ['E', 'D'], objective: 'Activar networking, visibilidad, oportunidades comerciales y medición.',
    tasks: [
      { objective: 'Activar tu red', task: 'Contactá a 5 personas de tu red con un mensaje personalizado sobre lo que hacés hoy.', expected: 'Conversaciones que pueden abrir oportunidades.', indicator: '5 mensajes enviados.' },
      { objective: 'Medir', task: 'Elegí una métrica (consultas, mensajes, reuniones) y registrá tu punto de partida.', expected: 'Una forma de saber si avanzás.', indicator: 'Métrica registrada.' },
      { objective: 'Crear un camino de contacto', task: 'Definí qué paso concreto querés que dé alguien interesado (escribirte, agendar, descargar).', expected: 'Un recorrido claro hacia la oportunidad.', indicator: 'Llamado a la acción definido y visible.' },
    ],
  },
];

function tasksPerWeek(time?: string) {
  return time === 'lt1' ? 1 : time === '1to3' ? 2 : 3;
}

export function buildPlan(r: ScoreResult, profile: Profile): PlanWeek[] {
  const base = tasksPerWeek(profile.complementary.time);
  return WEEK_BANK.map((w, i) => {
    // Las semanas que trabajan la dimensión prioritaria reciben una tarea extra (máx 3).
    const n = Math.min(3, base + (w.focus.includes(r.priority) ? 1 : 0));
    return {
      week: i + 1, name: w.name, focus: w.focus, objective: w.objective,
      tasks: w.tasks.slice(0, n).map((t, j) => ({ ...t, id: `w${i + 1}t${j + 1}` })),
    };
  });
}

export interface Report {
  greeting: string;
  interpretations: Record<DimensionKey, string>;
  strength: { dim: DimensionKey; text: string };
  opportunity: { dim: DimensionKey; text: string };
  priority: { dim: DimensionKey; headline: string; interpretation: string; action: string; benefit: string };
  actions: string[];
  positioning: string;
  territory: { text: string; questions: string[] };
  channel: ReturnType<typeof recommendedChannel>;
  growth: ReturnType<typeof growthRecommendation>;
  mindset: string | null;
  plan: PlanWeek[];
}

export function buildReport(r: ScoreResult, answers: Answers, profile: Profile): Report {
  const interpretations = {} as Record<DimensionKey, string>;
  for (const k of ['C', 'O', 'D', 'E'] as DimensionKey[]) interpretations[k] = INTERPRETATION[k][band(r.dimensions[k])];
  const actions = pickActions(r.priority, profile);
  const dim = DIMENSIONS.find((d) => d.key === r.priority)!;
  return {
    greeting: `${profile.firstName}, este es tu punto de partida.`,
    interpretations,
    strength: { dim: r.strength, text: STRENGTH_TEXT[r.strength] },
    opportunity: { dim: r.priority, text: interpretations[r.priority] },
    priority: {
      dim: r.priority,
      headline: PRIORITY_HEADLINE[r.priority],
      interpretation: `${r.priorityReason} ${dim.question}`,
      action: actions[0],
      benefit: PRIORITY_BENEFIT[r.priority],
    },
    actions,
    positioning: positioningDraft(profile),
    territory: territoryFor(profile),
    channel: recommendedChannel(profile),
    growth: growthRecommendation(r, answers, profile),
    mindset: mindsetNote(answers, profile),
    plan: buildPlan(r, profile),
  };
}

/**
 * Territorio de posicionamiento (brief 3.0, punto 38): surge de lo DECLARADO (profesión y objetivo),
 * sin inventar especialidades. Se entrega como punto de partida + preguntas para definirlo.
 */
export function territoryFor(profile: Profile) {
  const prof = profile.profession.trim();
  const goal = profile.goal.trim().replace(/\.$/, '');
  return {
    text: `Tu territorio puede construirse en la intersección entre lo que hacés («${prof}») y lo que buscás («${goal}»). No es un eslogan: es el tema por el que querés que te busquen y te recomienden.`,
    questions: [
      '¿En qué parte de tu trabajo tenés más experiencia y resultados demostrables?',
      '¿Sobre qué tema te consultan con más frecuencia?',
      '¿Para qué público ese tema es más valioso?',
    ],
  };
}

/** Vista previa del Brand Roadmap para la landing: semanas, objetivo y una tarea de ejemplo. */
export const ROADMAP_PREVIEW = WEEK_BANK.map((w, i) => ({ week: i + 1, name: w.name, objective: w.objective, example: w.tasks[0].task }));
