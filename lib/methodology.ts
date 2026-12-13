// Metodología CODE 2.1 — fuente única de preguntas, escala, niveles y ponderaciones.
// En fase 2 este contenido se edita desde /admin y se guarda en assessment_versions;
// este archivo queda como versión inicial (seed) y como respaldo offline.

export const METHODOLOGY_VERSION = 'code-2.1.1'; // 2.1.1: textos del brief consolidado 3.0 (sin cambios de fórmula)
export const SCORING_VERSION = 'scoring-1.0.0';

export type DimensionKey = 'C' | 'O' | 'D' | 'E';

export interface Dimension {
  key: DimensionKey;
  name: string;
  fullName: string;
  question: string; // pregunta fundamental
  intro: string; // frase editorial para la transición
  evaluates: string[];
}

export const DIMENSIONS: Dimension[] = [
  {
    key: 'C',
    name: 'Claridad',
    fullName: 'Claridad estratégica',
    question: '¿Sabés qué querés construir, para quién y con qué dirección?',
    intro: 'Toda dirección comienza con una decisión.',
    evaluates: ['Objetivos profesionales', 'Público prioritario', 'Problema que resuelve', 'Propuesta de valor', 'Dirección comercial', 'Coherencia de decisiones'],
  },
  {
    key: 'O',
    name: 'Origen',
    fullName: 'Origen e identidad',
    question: '¿Qué sostiene la marca que estás construyendo?',
    intro: 'Tu historia sostiene lo que hoy podés aportar.',
    evaluates: ['Historia profesional', 'Experiencias', 'Valores', 'Creencias', 'Identidad', 'Mentalidad', 'Capacidad de sostener la visibilidad'],
  },
  {
    key: 'D',
    name: 'Diferencial',
    fullName: 'Diferencial y posicionamiento',
    question: '¿Por qué deberían elegirte a vos?',
    intro: 'Tu experiencia necesita una razón reconocible para ser elegida.',
    evaluates: ['Competencias distintivas', 'Especialización', 'Evidencia profesional', 'Autoridad', 'Imagen estratégica', 'Percepción deseada', 'Territorio de reconocimiento'],
  },
  {
    key: 'E',
    name: 'Expresión',
    fullName: 'Expresión y expansión',
    question: '¿Cómo transformás tu valor profesional en reconocimiento y oportunidades?',
    intro: 'Tu valor necesita encontrar una forma de hacerse visible.',
    evaluates: ['Comunicación estratégica', 'Presencia digital', 'Consistencia', 'Estrategia de contenidos', 'Networking', 'Captación', 'Conversión', 'Orgánico y publicidad', 'Marketing 360°'],
  },
];

export const SCALE = [
  { value: 1, label: 'Todavía no lo tengo definido.' },
  { value: 2, label: 'Estoy comenzando a trabajarlo.' },
  { value: 3, label: 'Lo tengo parcialmente desarrollado.' },
  { value: 4, label: 'Lo tengo definido y lo aplico.' },
  { value: 5, label: 'Lo tengo consolidado y puedo demostrarlo.' },
] as const;

export interface Question {
  id: string; // estable entre versiones: q1..q16
  dimension: DimensionKey;
  text: string;
  mindset?: boolean; // indicador de mentalidad transversal
  /** Cinco respuestas propias, de 1 (punto de partida) a 5 (mayor desarrollo). El puntaje no cambia. */
  options: [string, string, string, string, string];
}

export const QUESTIONS: Question[] = [
  { id: 'q1', dimension: 'C', text: 'Tengo definido el objetivo que quiero alcanzar con mi marca personal.', options: ['No tengo un objetivo claro todavía.', 'Tengo una idea general, sin definir.', 'Lo tengo definido, pero sin plazo ni forma de medirlo.', 'Está definido y orienta mis decisiones.', 'Está definido, con plazo y forma de medirlo.'] },
  { id: 'q2', dimension: 'C', text: 'Sé a qué tipo de personas, empresas o instituciones quiero llegar.', options: ['Le hablo a todo el mundo.', 'Tengo una idea amplia («emprendedores», «empresas»).', 'Identifico un público, pero no lo conozco en detalle.', 'Sé quiénes son, qué necesitan y dónde están.', 'Lo tengo definido y lo confirman mis clientes o contactos actuales.'] },
  { id: 'q3', dimension: 'C', text: 'Puedo explicar claramente qué problema resuelvo y qué valor aporto.', options: ['Me cuesta explicarlo.', 'Lo explico, pero largo o distinto cada vez.', 'Tengo una explicación, pero no termina de convencer.', 'Lo explico en una o dos frases claras.', 'Lo explico claro y otros lo repiten cuando me recomiendan.'] },
  { id: 'q4', dimension: 'C', text: 'Mis decisiones de comunicación responden a una dirección profesional concreta.', options: ['Comunico sin una dirección definida.', 'A veces pienso en mi objetivo antes de comunicar.', 'Tengo una dirección, pero no siempre la sigo.', 'La mayoría de mis decisiones siguen esa dirección.', 'Todo lo que comunico responde a mi dirección y puedo justificarlo.'] },
  { id: 'q5', dimension: 'O', text: 'Reconozco cuáles son las experiencias que sustentan mi autoridad profesional.', options: ['No sabría cuáles destacar.', 'Tengo algunas en mente, sin ordenar.', 'Las identifico, pero no las uso al presentarme.', 'Las tengo claras y las menciono cuando corresponde.', 'Las tengo ordenadas y las uso con intención en mi comunicación.'] },
  { id: 'q6', dimension: 'O', text: 'Tengo identificados los valores y principios que quiero transmitir.', options: ['No lo pensé todavía.', 'Los intuyo, pero no los puse en palabras.', 'Puedo nombrarlos, pero no se notan en lo que comunico.', 'Los tengo definidos y se reflejan en mi trabajo.', 'Están definidos y otras personas me los reconocen.'] },
  { id: 'q7', dimension: 'O', text: 'Estoy dispuesto/a a comunicar públicamente mi experiencia, incluso sin sentirme completamente preparado/a.', mindset: true, options: ['Me frena mucho: prefiero esperar a sentirme lista o listo.', 'Me cuesta; lo hago muy de vez en cuando.', 'A veces me animo.', 'Casi siempre me animo.', 'Sí, ya lo hago aunque no me sienta lista o listo.'] },
  { id: 'q8', dimension: 'O', text: 'Existe coherencia entre quién soy, lo que hago y la imagen que proyecto.', mindset: true, options: ['Siento que no coinciden.', 'Coinciden en algunos aspectos.', 'Coinciden bastante, con diferencias visibles.', 'Coinciden en casi todo.', 'Coinciden y otras personas lo perciben así.'] },
  { id: 'q9', dimension: 'D', text: 'Puedo explicar qué me distingue de otros profesionales de mi sector.', options: ['No sabría decirlo.', 'Lo intuyo, pero me cuesta explicarlo.', 'Puedo nombrar algo, pero otros también lo dicen.', 'Lo explico con claridad.', 'Lo explico y otros lo reconocen sin que yo lo diga.'] },
  { id: 'q10', dimension: 'D', text: 'Tengo evidencias que respaldan mis conocimientos y experiencia.', options: ['No tengo evidencias para mostrar.', 'Tengo algunas, sin reunir ni ordenar.', 'Las tengo, pero no las muestro.', 'Las tengo reunidas y las uso cuando hace falta.', 'Tengo casos, resultados o testimonios visibles y públicos.'] },
  { id: 'q11', dimension: 'D', text: 'Mi imagen profesional refleja el posicionamiento que quiero alcanzar.', options: ['No refleja lo que quiero lograr.', 'Lo refleja en pocos aspectos.', 'Lo refleja en parte; hay cosas por ajustar.', 'Lo refleja en casi todo.', 'Lo refleja por completo y es coherente en todos mis canales.'] },
  { id: 'q12', dimension: 'D', text: 'Tengo identificado el territorio profesional por el que quiero ser reconocido/a.', options: ['No lo tengo identificado.', 'Tengo varios temas posibles y no elegí.', 'Elegí un tema, pero es muy amplio.', 'Tengo un territorio claro.', 'Tengo un territorio claro y ya me buscan por él.'] },
  { id: 'q13', dimension: 'E', text: 'Comunico mi experiencia de manera clara y consistente.', options: ['Casi no comunico mi experiencia.', 'Comunico de vez en cuando, sin un hilo claro.', 'Comunico con cierta frecuencia, sin constancia.', 'Comunico con claridad y constancia.', 'Comunico con claridad y constancia, y genera respuesta.'] },
  { id: 'q14', dimension: 'E', text: 'Mis canales digitales están alineados con mis objetivos profesionales.', options: ['No tengo canales o no los uso.', 'Los tengo, pero no responden a mi objetivo.', 'Algunos están alineados y otros no.', 'Están alineados con mi objetivo.', 'Están alineados y cada uno cumple un rol definido.'] },
  { id: 'q15', dimension: 'E', text: 'Tengo una estrategia para generar relaciones, visibilidad y oportunidades.', options: ['No tengo una estrategia.', 'Las oportunidades llegan solas o por casualidad.', 'Hago acciones sueltas.', 'Tengo una estrategia y la aplico.', 'Tengo una estrategia que ya genera oportunidades.'] },
  { id: 'q16', dimension: 'E', text: 'Sé cómo medir si mis acciones de comunicación contribuyen a mi crecimiento profesional.', options: ['No mido nada.', 'Miro algunos números sin saber qué significan.', 'Mido algunas cosas, sin un registro ordenado.', 'Sé qué medir y lo reviso.', 'Mido, reviso y tomo decisiones con esos datos.'] },
];

// Preguntas complementarias: no puntúan, personalizan las recomendaciones.
export type ComplementaryKey =
  | 'difficulty' | 'goal6m' | 'channels' | 'opportunities' | 'barrier' | 'time' | 'ads' | 'offer' | 'leadSystem' | 'measure';

export interface ComplementaryQuestion {
  key: ComplementaryKey;
  text: string;
  multi?: boolean;
  options: { value: string; label: string }[];
}

export const COMPLEMENTARY: ComplementaryQuestion[] = [
  {
    key: 'difficulty',
    text: '¿Cuál es actualmente tu mayor dificultad profesional?',
    options: [
      { value: 'clarity', label: 'No sé bien cómo definir lo que ofrezco' },
      { value: 'differentiation', label: 'Me cuesta diferenciarme' },
      { value: 'visibility', label: 'Tengo experiencia pero poca visibilidad' },
      { value: 'consistency', label: 'No logro sostener la comunicación' },
      { value: 'conversion', label: 'Tengo presencia, pero no se traduce en oportunidades' },
      { value: 'image', label: 'Mi imagen no refleja mi nivel profesional' },
    ],
  },
  {
    key: 'goal6m',
    text: '¿Qué te gustaría conseguir durante los próximos seis meses?',
    options: [
      { value: 'clients', label: 'Más clientes o ventas' },
      { value: 'authority', label: 'Ser referente en mi tema' },
      { value: 'job', label: 'Un nuevo puesto o ascenso' },
      { value: 'launch', label: 'Lanzar un servicio o proyecto' },
      { value: 'network', label: 'Ampliar mi red profesional' },
      { value: 'prices', label: 'Cobrar mejor por lo que hago' },
    ],
  },
  {
    key: 'channels',
    text: '¿Qué canales digitales utilizás?',
    multi: true,
    options: [
      { value: 'instagram', label: 'Instagram' },
      { value: 'linkedin', label: 'LinkedIn' },
      { value: 'tiktok', label: 'TikTok' },
      { value: 'facebook', label: 'Facebook' },
      { value: 'web', label: 'Sitio web' },
      { value: 'whatsapp', label: 'WhatsApp Business' },
      { value: 'none', label: 'Ninguno por ahora' },
    ],
  },
  {
    key: 'ads',
    text: '¿Invertís actualmente en publicidad?',
    options: [
      { value: 'no', label: 'No' },
      { value: 'sometimes', label: 'De vez en cuando, sin estrategia' },
      { value: 'regular', label: 'Sí, de forma regular' },
      { value: 'regular_measured', label: 'Sí, y mido los resultados' },
    ],
  },
  {
    key: 'opportunities',
    text: '¿Qué tipo de oportunidades estás buscando?',
    options: [
      { value: 'clients', label: 'Clientes particulares' },
      { value: 'b2b', label: 'Empresas o instituciones' },
      { value: 'employment', label: 'Empleo o cargos' },
      { value: 'speaking', label: 'Conferencias, medios o alianzas' },
      { value: 'investment', label: 'Socios o inversión' },
    ],
  },
  {
    key: 'barrier',
    text: '¿Qué te dificulta mostrar más tu experiencia?',
    options: [
      { value: 'exposure', label: 'Me incomoda exponerme' },
      { value: 'perfectionism', label: 'Siento que nunca está lo suficientemente bien' },
      { value: 'comparison', label: 'Me comparo con otros' },
      { value: 'time', label: 'Falta de tiempo' },
      { value: 'knowhow', label: 'No sé qué comunicar' },
      { value: 'none', label: 'Nada en particular' },
    ],
  },
  {
    key: 'time',
    text: '¿Cuánto tiempo semanal podés dedicar al desarrollo de tu marca?',
    options: [
      { value: 'lt1', label: 'Menos de 1 hora' },
      { value: '1to3', label: 'Entre 1 y 3 horas' },
      { value: '3to5', label: 'Entre 3 y 5 horas' },
      { value: 'gt5', label: 'Más de 5 horas' },
    ],
  },
  {
    key: 'offer',
    text: '¿Tenés una oferta o servicio definido?',
    options: [
      { value: 'yes', label: 'Sí, clara y con precio' },
      { value: 'partial', label: 'Sí, pero todavía no está bien definida' },
      { value: 'no', label: 'Todavía no' },
    ],
  },
  {
    key: 'leadSystem',
    text: '¿Contás con un sistema para captar potenciales clientes?',
    options: [
      { value: 'yes', label: 'Sí, tengo un proceso' },
      { value: 'informal', label: 'Llegan por recomendación o de forma informal' },
      { value: 'no', label: 'No' },
    ],
  },
  {
    key: 'measure',
    text: '¿Podés medir consultas, reservas o ventas?',
    options: [
      { value: 'yes', label: 'Sí, lo registro' },
      { value: 'partial', label: 'Más o menos, sin un registro ordenado' },
      { value: 'no', label: 'No' },
    ],
  },
];

export const STAGES = [
  { value: 'starting', label: 'Estoy comenzando.' },
  { value: 'low_visibility', label: 'Tengo experiencia, pero poca visibilidad.' },
  { value: 'no_strategy', label: 'Tengo presencia digital, pero sin estrategia.' },
  { value: 'active', label: 'Tengo una marca activa y quiero posicionarme mejor.' },
  { value: 'monetize', label: 'Busco convertir mi reputación en oportunidades comerciales.' },
] as const;

export const LEVELS = [
  { min: 0, max: 24.999, name: 'Exploración', description: 'Estás identificando las bases de tu marca personal.' },
  { min: 25, max: 49.999, name: 'Construcción', description: 'Ya hay fundamentos en marcha que necesitan dirección.' },
  { min: 50, max: 74.999, name: 'Consolidación', description: 'Tenés una base sólida para ordenar y potenciar.' },
  { min: 75, max: 89.999, name: 'Posicionamiento estratégico', description: 'Tu marca tiene dirección; el desafío es amplificarla.' },
  { min: 90, max: 100, name: 'Expansión', description: 'Estás en condiciones de escalar tu presencia y tus oportunidades.' },
];

/**
 * Perfiles de desarrollo (capa de lenguaje sobre los niveles; NO cambia fórmulas ni umbrales).
 * Correspondencia propuesta — editable en un solo lugar:
 *  Exploración (0–<25)                      → The Explorer
 *  Construcción (25–<50) → The Architect · Consolidación (50–<75) → The Strategist
 *  Posicionamiento estratégico (75–<90)     → The Authority
 *  Expansión (90–100)                       → The Visionary
 */
export const PROFILES: Record<string, { name: string; tagline: string }> = {
  'Exploración': { name: 'The Explorer', tagline: 'Estás descubriendo qué querés construir.' },
  'Construcción': { name: 'The Architect', tagline: 'Estás construyendo las bases de tu marca.' },
  'Consolidación': { name: 'The Strategist', tagline: 'Tu estructura está en pie: ahora toca ordenarla y potenciarla.' },
  'Posicionamiento estratégico': { name: 'The Authority', tagline: 'Tu marca tiene dirección y empieza a ser referencia.' },
  'Expansión': { name: 'The Visionary', tagline: 'Estás en condiciones de escalar tu influencia y tus oportunidades.' },
};

export const WEIGHTS: Record<DimensionKey, number> = { C: 1, O: 1, D: 1, E: 1 };

// Último criterio de desempate (después de objetivo, dificultad y dependencias).
export const PRIORITY_TIEBREAK: DimensionKey[] = ['C', 'O', 'D', 'E']; // brief 3.0: C, O, D, E

/** Respuestas de una afirmación con su valor 1–5. */
export const optionsFor = (q: Question) => q.options.map((label, i) => ({ value: i + 1, label }));
