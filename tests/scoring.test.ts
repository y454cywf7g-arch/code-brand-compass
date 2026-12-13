import { test } from 'node:test';
import assert from 'node:assert/strict';
import { score, dimensionScore, levelFor } from '../lib/scoring.ts';
import { buildReport, growthRecommendation, positioningDraft } from '../lib/recommendations.ts';

const fill = (c: number[], o: number[], d: number[], e: number[]) => {
  const all = [...c, ...o, ...d, ...e];
  return Object.fromEntries(all.map((v, i) => [`q${i + 1}`, v]));
};

test('fórmula de dimensión: mínimo, máximo e intermedios', () => {
  assert.equal(dimensionScore([1, 1, 1, 1]), 0);
  assert.equal(dimensionScore([5, 5, 5, 5]), 100);
  assert.equal(dimensionScore([3, 3, 3, 3]), 50);
  assert.equal(dimensionScore([4, 4, 4, 4]), 75);
  assert.equal(dimensionScore([2, 3, 3, 3]), 43.75);
});

test('respuestas inválidas o incompletas se rechazan', () => {
  assert.throws(() => dimensionScore([0, 1, 1, 1]));
  assert.throws(() => dimensionScore([6, 1, 1, 1]));
  assert.throws(() => score({ q1: 3 }));
});

test('ejemplo del brief: agente inmobiliario = 56,25', () => {
  // C 75 (suma 16), O 62,5 (suma 14), D 37,5 (suma 10), E 50 (suma 12)
  const a = fill([4, 4, 4, 4], [4, 4, 3, 3], [3, 3, 2, 2], [3, 3, 3, 3]);
  const r = score(a);
  assert.deepEqual(r.dimensions, { C: 75, O: 62.5, D: 37.5, E: 50 });
  assert.equal(r.index, 56.25);
  assert.equal(r.level.name, 'Consolidación');
  assert.equal(r.priority, 'D');
  assert.equal(r.strength, 'C');
  assert.deepEqual(r.positioning, { x: 56.25, y: 50 });
});

test('umbrales de nivel', () => {
  assert.equal(levelFor(0).name, 'Exploración');
  assert.equal(levelFor(24.99).name, 'Exploración');
  assert.equal(levelFor(25).name, 'Construcción');
  assert.equal(levelFor(50).name, 'Consolidación');
  assert.equal(levelFor(75).name, 'Posicionamiento estratégico');
  assert.equal(levelFor(89.99).name, 'Posicionamiento estratégico');
  assert.equal(levelFor(90).name, 'Expansión');
  assert.equal(levelFor(100).name, 'Expansión');
});

test('desempate de prioridad: objetivo, dificultad y luego C > O > D > E', () => {
  const r = score(fill([2, 2, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2], [2, 2, 2, 2]));
  assert.equal(r.priority, 'C');
  const r2 = score(fill([4, 4, 4, 4], [2, 2, 2, 2], [4, 4, 4, 4], [2, 2, 2, 2]));
  assert.equal(r2.priority, 'O');
});

const profile = (over: any = {}) => ({
  firstName: 'Ana', profession: 'Agente inmobiliario', sector: 'inmobiliario', goal: 'Más clientes',
  stage: 'no_strategy', complementary: { time: '1to3', ads: 'no', opportunities: 'clients', channels: ['instagram'], ...over },
});

test('las recomendaciones cambian según el perfil', () => {
  const a = fill([4, 4, 4, 4], [4, 4, 3, 3], [3, 3, 2, 2], [3, 3, 3, 3]);
  const r = score(a);
  const rep1 = buildReport(r, a, profile());
  assert.match(rep1.positioning, /compradores e inversores/);
  assert.equal(rep1.channel.main, 'Instagram');
  assert.equal(rep1.growth.mode, 'organic'); // D < 50
  const rep2 = buildReport(r, a, { ...profile({ opportunities: 'b2b' }), sector: 'consultoria' });
  assert.equal(rep2.channel.main, 'LinkedIn');
  assert.notEqual(rep1.positioning, rep2.positioning);
  // tiempo disponible cambia la cantidad de tareas
  const short = buildReport(r, a, profile({ time: 'lt1' }));
  const long = buildReport(r, a, profile({ time: 'gt5' }));
  const count = (rep: any) => rep.plan.reduce((n: number, w: any) => n + w.tasks.length, 0);
  assert.ok(count(short) < count(long));
});

test('módulo orgánico vs pauta', () => {
  const strong = fill([5, 5, 5, 5], [4, 4, 4, 4], [4, 4, 4, 4], [4, 4, 4, 5]);
  const r = score(strong);
  assert.equal(growthRecommendation(r, strong, profile({ ads: 'regular_measured' })).mode, 'ads');
  assert.equal(growthRecommendation(r, strong, profile({ ads: 'no' })).mode, 'combined');
});

test('motor de prioridad: empates por objetivo y dificultad, y dependencias', async () => {
  const { resolvePriority } = await import('../lib/scoring.ts');
  const flat = { C: 50, O: 50, D: 50, E: 50 } as any;
  assert.equal(resolvePriority(flat, {}, {}).priority, 'C');
  assert.equal(resolvePriority(flat, {}, { goal6m: 'authority' }).priority, 'D');
  assert.equal(resolvePriority(flat, {}, { difficulty: 'visibility' }).priority, 'E');
  assert.deepEqual(resolvePriority(flat, {}, {}).ties, ['C', 'O', 'D', 'E']);
  // Expresión más baja pero propuesta de valor indefinida → Claridad (ejemplo del brief)
  const r = resolvePriority({ C: 37.5, O: 62.5, D: 50, E: 25 } as any, { q3: 2 }, {});
  assert.equal(r.candidate, 'E'); assert.equal(r.priority, 'C'); assert.match(r.reason, /propuesta de valor/);
  // Expresión más baja y Diferencial también bajo y cercano → Diferencial
  assert.equal(resolvePriority({ C: 75, O: 62.5, D: 37.5, E: 25 } as any, { q3: 4 }, {}).priority, 'D');
  // Expresión más baja con Diferencial sólido → Expresión
  assert.equal(resolvePriority({ C: 75, O: 62.5, D: 75, E: 25 } as any, { q3: 4 }, {}).priority, 'E');
});

test('perfiles por nivel y clasificación sin redondear', async () => {
  const { profileFor, levelFor } = await import('../lib/scoring.ts');
  assert.equal(profileFor('Exploración').name, 'The Explorer');
  assert.equal(profileFor('Consolidación').name, 'The Strategist');
  assert.equal(profileFor('Construcción').name, 'The Architect');
  assert.equal(profileFor('Posicionamiento estratégico').name, 'The Authority');
  assert.equal(profileFor('Expansión').name, 'The Visionary');
  assert.equal(levelFor(74.999).name, 'Consolidación');
  assert.equal(levelFor(89.9999).name, 'Posicionamiento estratégico');
});

test('todas las respuestas en 1 y en 5', () => {
  const ones = Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`q${i + 1}`, 1]));
  const fives = Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`q${i + 1}`, 5]));
  const r1 = score(ones); const r5 = score(fives);
  assert.equal(r1.index, 0); assert.equal(r1.level.name, 'Exploración');
  assert.equal(r5.index, 100); assert.equal(r5.level.name, 'Expansión');
  assert.deepEqual(r1.positioning, { x: 0, y: 0 });
});

test('propuesta de valor: se arma con las palabras de la persona, con respaldo por sector y siglas', () => {
  const base = { firstName: 'Ana', profession: 'x', sector: 'corporativo', goal: 'y', stage: 'active' };
  assert.equal(positioningDraft({ ...base, complementary: { valueAudience: 'A mujeres profesionales.', valueOutcome: 'Para posicionarse con estrategia', valueEdge: 'con 10 años en ventas digitales.' } }),
    'Ayudo a mujeres profesionales a posicionarse con estrategia, a través de 10 años en ventas digitales.');
  assert.match(positioningDraft({ ...base, complementary: {} }), /^Acompaño a organizaciones/);
  assert.equal(positioningDraft({ ...base, complementary: { valueAudience: 'PyMEs', valueOutcome: 'vender más' } }), 'Ayudo a PyMEs a vender más.');
});
