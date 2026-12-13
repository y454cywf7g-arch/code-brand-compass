import {
  QUESTIONS, LEVELS, WEIGHTS, PROFILES, PRIORITY_TIEBREAK, METHODOLOGY_VERSION, SCORING_VERSION,
  type DimensionKey,
} from './methodology.ts';

export type Answers = Record<string, number>; // q1..q16 -> 1..5

export interface PriorityContext { goal6m?: string; difficulty?: string }

export interface ScoreResult {
  dimensions: Record<DimensionKey, number>; // 0..100
  index: number; // 0..100
  level: (typeof LEVELS)[number];
  priority: DimensionKey; // prioridad estratégica final (motor con dependencias)
  priorityCandidate: DimensionKey; // dimensión de menor puntaje
  priorityTies: DimensionKey[]; // dimensiones empatadas en el menor puntaje
  priorityReason: string; // explicación guardada de la prioridad
  strength: DimensionKey; // dimensión más alta
  positioning: { x: number; y: number }; // mapa: X = prom(C,D), Y = E
  methodologyVersion: string;
  scoringVersion: string;
}

const KEYS: DimensionKey[] = ['C', 'O', 'D', 'E'];

export function round(n: number, decimals = 2) {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

/** Puntuación = ((suma - 4) / 16) × 100, para una dimensión de 4 preguntas 1..5. */
export function dimensionScore(values: number[]): number {
  if (values.length !== 4) throw new Error('Cada dimensión requiere 4 respuestas');
  for (const v of values) {
    if (!Number.isInteger(v) || v < 1 || v > 5) throw new Error(`Respuesta inválida: ${v}`);
  }
  const sum = values.reduce((a, b) => a + b, 0);
  return round(((sum - 4) / 16) * 100);
}

/** Clasifica con la puntuación original sin redondear: [0,25) [25,50) [50,75) [75,90) [90,100]. */
export function levelFor(index: number) {
  if (index >= 90) return LEVELS[4];
  if (index >= 75) return LEVELS[3];
  if (index >= 50) return LEVELS[2];
  if (index >= 25) return LEVELS[1];
  return LEVELS[0];
}

export function profileFor(levelName: string) {
  return PROFILES[levelName];
}

/** Dimensiones empatadas en el puntaje más bajo (para mostrar empates en la brújula). */
export function tiedLowest(r: ScoreResult): DimensionKey[] {
  const min = Math.min(...KEYS.map((k) => r.dimensions[k]));
  return KEYS.filter((k) => r.dimensions[k] === min);
}

export function isComplete(answers: Answers) {
  return QUESTIONS.every((q) => Number.isInteger(answers[q.id]) && answers[q.id] >= 1 && answers[q.id] <= 5);
}

export function score(answers: Answers, weights = WEIGHTS, ctx: PriorityContext = {}): ScoreResult {
  if (!isComplete(answers)) throw new Error('Diagnóstico incompleto');
  const dims = {} as Record<DimensionKey, number>;
  for (const k of KEYS) {
    dims[k] = dimensionScore(QUESTIONS.filter((q) => q.dimension === k).map((q) => answers[q.id]));
  }
  const totalW = KEYS.reduce((a, k) => a + weights[k], 0);
  const rawIndex = KEYS.reduce((a, k) => a + dims[k] * weights[k], 0) / totalW;
  const index = round(rawIndex);

  const pr = resolvePriority(dims, answers, ctx);
  const priority = pr.priority;
  // fortaleza: la más alta; en empate, orden C,O,D,E y distinta de la prioridad salvo perfil plano
  const strength = [...KEYS]
    .filter((k) => k !== priority || KEYS.every((x) => dims[x] === dims[k]))
    .sort((a, b) => dims[b] - dims[a] || KEYS.indexOf(a) - KEYS.indexOf(b))[0];

  return {
    dimensions: dims,
    index,
    level: levelFor(rawIndex),
    priority,
    priorityCandidate: pr.candidate,
    priorityTies: pr.ties,
    priorityReason: pr.reason,
    strength,
    positioning: { x: round((dims.C + dims.D) / 2), y: dims.E },
    methodologyVersion: METHODOLOGY_VERSION,
    scoringVersion: SCORING_VERSION,
  };
}

/** true si todas las dimensiones tienen el mismo puntaje (perfil plano). */
export function isFlat(r: ScoreResult) {
  return KEYS.every((k) => r.dimensions[k] === r.dimensions.C);
}

const NAME: Record<DimensionKey, string> = { C: 'Claridad', O: 'Origen', D: 'Diferencial', E: 'Expresión' };
const GOAL_DIM: Record<string, DimensionKey> = { launch: 'C', job: 'O', authority: 'D', clients: 'E', prices: 'D', network: 'E' };
const DIFF_DIM: Record<string, DimensionKey> = { clarity: 'C', differentiation: 'D', image: 'D', visibility: 'E', consistency: 'E', conversion: 'E' };

/**
 * Motor de prioridad estratégica (brief 3.0, punto 35).
 * 1) Candidata: la dimensión de menor puntaje.
 * 2) Empates: objetivo declarado → dificultad declarada → orden metodológico C, O, D, E.
 * 3) Dependencias: si la candidata es Expresión o Diferencial y la propuesta de valor está indefinida
 *    (Claridad < 50 y C3 ≤ 2), se prioriza Claridad. Si la candidata es Expresión y Diferencial también
 *    está bajo (< 50, a no más de 12,5 puntos), se prioriza Diferencial: diferenciación antes que amplificación.
 */
export function resolvePriority(dims: Record<DimensionKey, number>, answers: Answers, ctx: PriorityContext = {}) {
  const min = Math.min(...KEYS.map((k) => dims[k]));
  const ties = KEYS.filter((k) => dims[k] === min);
  let candidate: DimensionKey = ties[0];
  let reason = `${NAME[candidate]} es la dimensión con menor desarrollo (${String(dims[candidate]).replace(".", ",")}).`;
  if (ties.length > 1) {
    const byGoal = ctx.goal6m ? GOAL_DIM[ctx.goal6m] : undefined;
    const byDiff = ctx.difficulty ? DIFF_DIM[ctx.difficulty] : undefined;
    if (byGoal && ties.includes(byGoal)) { candidate = byGoal; reason = `Empate entre ${ties.map((k) => NAME[k]).join(', ')}; se prioriza ${NAME[candidate]} por tu objetivo declarado.`; }
    else if (byDiff && ties.includes(byDiff)) { candidate = byDiff; reason = `Empate entre ${ties.map((k) => NAME[k]).join(', ')}; se prioriza ${NAME[candidate]} por la dificultad que declaraste.`; }
    else { candidate = PRIORITY_TIEBREAK.find((k) => ties.includes(k))!; reason = `Empate entre ${ties.map((k) => NAME[k]).join(', ')}; se prioriza ${NAME[candidate]} por el orden metodológico.`; }
  }
  let priority = candidate;
  if ((candidate === 'E' || candidate === 'D') && dims.C < 50 && (answers.q3 ?? 5) <= 2) {
    priority = 'C';
    reason = `${NAME[candidate]} es la dimensión más baja, pero tu propuesta de valor todavía no está definida: conviene trabajar primero Claridad, porque sostiene a las demás.`;
  } else if (candidate === 'E' && dims.D < 50 && dims.D - dims.E <= 12.5) {
    priority = 'D';
    reason = 'Expresión es la dimensión más baja, pero tu diferencial también necesita desarrollo: conviene definir primero qué te distingue y después amplificarlo.';
  }
  return { priority, candidate, ties, reason };
}
