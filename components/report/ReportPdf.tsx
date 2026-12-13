'use client';
/**
 * Generador del informe "My CODE Brand Compass — Diagnóstico estratégico de marca personal".
 * PDF vectorial de exactamente dos páginas A4 verticales, con tipografías oficiales y texto seleccionable.
 * Se genera en el dispositivo (descarga inmediata, sin depender del servidor).
 */
import type { DimensionKey } from '@/lib/methodology';
import type { Report } from '@/lib/recommendations';

export interface ReportData {
  name: string;
  profession: string;
  createdAt: string;
  index: number;
  level: string;
  profile?: string | null;
  scores: Record<DimensionKey, number>;
  priority: DimensionKey;
  report: Report;
  positioning?: string;
  eco?: boolean;
  siteUrl: string;
  contact: { instagram: string; whatsapp?: string; email?: string };
}

const C = { burgundy: '#490E17', ivory: '#F2EAE1', champagne: '#C5A16B', raspberry: '#C52D62', blush: '#D8AFB8', ink: '#2A070D' };
const NAMES: Record<DimensionKey, string> = { C: 'Claridad', O: 'Origen', D: 'Diferencial', E: 'Expresión' };
const fmt = (n: number) => n.toLocaleString('es-PY', { maximumFractionDigits: 2 });

export async function generateReportPdf(d: ReportData): Promise<Blob> {
  const R = await import('@react-pdf/renderer');
  const { Document, Page, Text, View, Image, Svg, Circle, Line, Polygon, Path, G, Font, StyleSheet, pdf } = R;
  const origin = window.location.origin;
  Font.register({ family: 'DMSerif', fonts: [{ src: `${origin}/fonts/DMSerifDisplay.woff` }, { src: `${origin}/fonts/DMSerifDisplay-Italic.woff`, fontStyle: 'italic' }] });
  Font.register({ family: 'Instrument', fonts: [{ src: `${origin}/fonts/InstrumentSans.woff` }, { src: `${origin}/fonts/InstrumentSans-SemiBold.woff`, fontWeight: 600 }] });
  Font.register({ family: 'Allura', src: `${origin}/fonts/Allura.woff` });
  Font.registerHyphenationCallback((w) => [w]);

  const dark = !d.eco; // página 2 burgundy salvo modo ahorro de tinta
  const p2bg = dark ? C.burgundy : '#FFFFFF';
  const p2fg = dark ? C.ivory : C.burgundy;
  const date = new Date(d.createdAt).toLocaleDateString('es-PY', { day: 'numeric', month: 'long', year: 'numeric' });
  const rep = d.report;

  const s = StyleSheet.create({
    page1: { backgroundColor: d.eco ? '#FFFFFF' : C.ivory, color: C.burgundy, padding: 40, fontFamily: 'Instrument', fontSize: 10 },
    page2: { backgroundColor: p2bg, color: p2fg, padding: 40, fontFamily: 'Instrument', fontSize: 10 },
    head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 0.8, borderBottomColor: C.champagne, paddingBottom: 10 },
    brand: { flexDirection: 'row', alignItems: 'center' },
    label: { fontSize: 7.5, letterSpacing: 1.6, textTransform: 'uppercase', color: C.champagne },
    serif: { fontFamily: 'DMSerif' },
    rule: { borderTopWidth: 0.6, borderTopColor: C.champagne, marginTop: 12, paddingTop: 10 },
    small: { fontSize: 8, lineHeight: 1.4 },
  });

  const Header = ({ right, fg }: { right: string; fg: string }) => (
    <View style={s.head}>
      <View style={s.brand}>
        <Image src={`${origin}/brand/sello.png`} style={{ width: 26, height: 26, marginRight: 8 }} />
        <Text style={{ ...s.serif, fontSize: 13, letterSpacing: 3, color: fg }}>ANA CODE</Text>
      </View>
      <Text style={{ ...s.label, color: fg, opacity: 0.75 }}>{right}</Text>
    </View>
  );

  // ── Gauge (viewBox 240, radio 73, inicio arriba): valor exacto, sin efectos ──
  const Gauge = () => {
    const r = 73, circ = 2 * Math.PI * r;
    return (
      <Svg viewBox="0 0 240 240" style={{ width: 150, height: 150 }}>
        <Circle cx="120" cy="120" r="112" fill="none" stroke={C.champagne} strokeWidth={0.8} />
        <Circle cx="120" cy="120" r="92" fill="none" stroke={C.champagne} strokeWidth={0.5} opacity={0.6} />
        {Array.from({ length: 100 }, (_, i) => {
          const a = (i / 100) * 2 * Math.PI - Math.PI / 2, major = i % 10 === 0;
          const r1 = 106, r2 = major ? 98 : 102;
          return <Line key={i} x1={120 + r1 * Math.cos(a)} y1={120 + r1 * Math.sin(a)} x2={120 + r2 * Math.cos(a)} y2={120 + r2 * Math.sin(a)} stroke={C.champagne} strokeWidth={major ? 1 : 0.4} />;
        })}
        <Circle cx="120" cy="120" r={r} fill="none" stroke={C.blush} strokeWidth={3} />
        <Circle cx="120" cy="120" r={r} fill="none" stroke={C.burgundy} strokeWidth={3.5} strokeDasharray={`${(d.index / 100) * circ} ${circ}`} transform="rotate(-90 120 120)" />
      </Svg>
    );
  };

  // ── Radar: distancia = R × S / 100, ejes C arriba, O derecha, D abajo, E izquierda ──
  const Radar = ({ bg }: { bg: string }) => {
    const R0 = 70, cx = 110, cy = 100, order: DimensionKey[] = ['C', 'O', 'D', 'E'];
    const pt = (k: DimensionKey, v: number) => { const i = order.indexOf(k), a = (i * Math.PI) / 2 - Math.PI / 2; return [cx + (R0 * v) / 100 * Math.cos(a), cy + (R0 * v) / 100 * Math.sin(a)]; };
    const ring = (v: number) => order.map((k) => pt(k, v).join(',')).join(' ');
    const ink = bg === C.burgundy ? C.ivory : C.burgundy;
    return (
      <Svg viewBox="0 0 220 200" style={{ width: 220, height: 200, backgroundColor: bg }}>
        {[25, 50, 75, 100].map((v) => <Polygon key={v} points={ring(v)} fill="none" stroke={C.champagne} strokeWidth={v === 100 ? 0.8 : 0.4} opacity={0.7} />)}
        {order.map((k) => { const [x, y] = pt(k, 100); return <Line key={k} x1={cx} y1={cy} x2={x} y2={y} stroke={k === d.priority ? C.raspberry : C.champagne} strokeWidth={k === d.priority ? 1 : 0.4} />; })}
        <Polygon points={order.map((k) => pt(k, d.scores[k]).join(',')).join(' ')} fill={C.champagne} fillOpacity={0.35} stroke={C.champagne} strokeWidth={1.3} />
        {order.map((k) => { const [x, y] = pt(k, d.scores[k]); return <Circle key={k} cx={x} cy={y} r={2.8} fill={k === d.priority ? C.raspberry : C.champagne} />; })}
        <G>
          <Text x={cx} y={18} style={{ fontSize: 7, fill: ink, textAnchor: 'middle' } as any}>{`CLARIDAD ${fmt(d.scores.C)}`}</Text>
          <Text x={cx} y={190} style={{ fontSize: 7, fill: ink, textAnchor: 'middle' } as any}>{`DIFERENCIAL ${fmt(d.scores.D)}`}</Text>
          <Text x={cx + 76} y={cy - 6} style={{ fontSize: 7, fill: ink } as any}>ORIGEN</Text>
          <Text x={cx + 76} y={cy + 4} style={{ fontSize: 7, fill: ink } as any}>{fmt(d.scores.O)}</Text>
          <Text x={8} y={cy - 6} style={{ fontSize: 7, fill: ink } as any}>EXPRESIÓN</Text>
          <Text x={8} y={cy + 4} style={{ fontSize: 7, fill: ink } as any}>{fmt(d.scores.E)}</Text>
        </G>
      </Svg>
    );
  };

  // ── Brújula orientada a la prioridad (C 0°, O 90°, D 180°, E 270°) ──
  const Compass = () => {
    const ang = { C: 0, O: 90, D: 180, E: 270 }[d.priority];
    return (
      <Svg viewBox="0 0 300 300" style={{ width: 92, height: 92 }}>
        <Circle cx="150" cy="150" r="148" fill={C.burgundy} />
        {[112, 92, 68].map((r) => <Circle key={r} cx="150" cy="150" r={r} fill="none" stroke={C.champagne} strokeWidth={r === 112 ? 1.2 : 0.6} />)}
        {Array.from({ length: 72 }, (_, i) => { const a = ((i * 5 - 90) * Math.PI) / 180, maj = (i * 5) % 30 === 0; return <Line key={i} x1={150 + 112 * Math.cos(a)} y1={150 + 112 * Math.sin(a)} x2={150 + (maj ? 100 : 106) * Math.cos(a)} y2={150 + (maj ? 100 : 106) * Math.sin(a)} stroke={C.champagne} strokeWidth={maj ? 1.2 : 0.5} />; })}
        <G transform={`rotate(${ang} 150 150)`}>
          <Polygon points="150,56 157,150 150,160 143,150" fill={C.champagne} />
          <Polygon points="150,244 155,150 150,142 145,150" fill={C.ivory} opacity={0.8} />
        </G>
        <Circle cx="150" cy="150" r="7" fill={C.burgundy} stroke={C.champagne} strokeWidth={1.4} />
        <Text x={150} y={42} style={{ fontSize: 22, fill: C.ivory, textAnchor: 'middle', fontFamily: 'DMSerif' } as any}>C</Text>
        <Text x={268} y={158} style={{ fontSize: 22, fill: C.ivory, textAnchor: 'middle', fontFamily: 'DMSerif' } as any}>O</Text>
        <Text x={150} y={278} style={{ fontSize: 22, fill: C.ivory, textAnchor: 'middle', fontFamily: 'DMSerif' } as any}>D</Text>
        <Text x={32} y={158} style={{ fontSize: 22, fill: C.ivory, textAnchor: 'middle', fontFamily: 'DMSerif' } as any}>E</Text>
      </Svg>
    );
  };

  const Route = () => (
    <Svg viewBox="0 0 515 60" style={{ width: 515, height: 60 }}>
      <Path d="M20 40 C 90 0, 140 5, 180 18 S 270 62, 330 42 S 440 8, 495 18" fill="none" stroke={C.champagne} strokeWidth={1.2} strokeDasharray="4 5" />
      {[[20, 40], [180, 18], [330, 42], [495, 18]].map(([x, y], i) => (
        <G key={i}><Circle cx={x} cy={y} r={11} fill={dark ? C.burgundy : '#FFFFFF'} stroke={C.champagne} strokeWidth={1.1} /><Text x={x} y={y + 4} style={{ fontSize: 10, fill: p2fg, textAnchor: 'middle', fontFamily: 'DMSerif' } as any}>{`0${i + 1}`}</Text></G>
      ))}
    </Svg>
  );

  const doc = (
    <Document title="My CODE Brand Compass — Diagnóstico estratégico de marca personal" author="ANA CODE" subject={`CODE Brand Compass · ${d.name}`} creator="CODE Brand Compass by ANA CODE" language="es">
      {/* ─────────── Página 01 — Your Brand Identity ─────────── */}
      <Page size="A4" style={s.page1}>
        <Header right="Your Brand Identity · 01" fg={C.burgundy} />
        <Text style={{ ...s.label, marginTop: 18 }}>My CODE Brand Compass — Diagnóstico estratégico de marca personal</Text>
        <Text style={{ ...s.serif, fontSize: 28, marginTop: 4 }}>{d.name}</Text>
        <Text style={{ fontSize: 10, opacity: 0.75 }}>{d.profession} · {date}</Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }}>
          <View style={{ width: 210, alignItems: 'center' }}>
            <View style={{ position: 'relative', width: 150, height: 150 }}>
              <Gauge />
              <View style={{ position: 'absolute', top: 52, left: 0, width: 150, alignItems: 'center' }}>
                <Text style={{ ...s.serif, fontSize: 28 }}>{fmt(d.index)}</Text>
                <Text style={{ fontSize: 5.5, letterSpacing: 1.2, opacity: 0.7 }}>BRAND COMPASS SCORE /100</Text>
              </View>
            </View>
            <Text style={{ ...s.serif, fontSize: 14, marginTop: 6 }}>{d.level}</Text>
            {d.profile ? <Text style={{ fontFamily: 'Allura', fontSize: 26, color: C.champagne }}>{d.profile}</Text> : null}
            <Text style={{ fontSize: 8, opacity: 0.7 }}>Tu punto de partida estratégico</Text>
          </View>
          <Radar bg={d.eco ? '#FFFFFF' : C.burgundy} />
        </View>

        <View style={{ marginTop: 16 }}>
          {(['C', 'O', 'D', 'E'] as DimensionKey[]).map((k) => (
            <View key={k} style={{ flexDirection: 'row', borderTopWidth: 0.5, borderTopColor: C.champagne, paddingVertical: 6 }} wrap={false}>
              <Text style={{ ...s.serif, width: 18, fontSize: 14, color: C.champagne }}>{k}</Text>
              <Text style={{ width: 70, fontWeight: 600 }}>{NAMES[k]}</Text>
              <Text style={{ ...s.serif, width: 38, fontSize: 12 }}>{fmt(d.scores[k])}</Text>
              <Text style={{ flex: 1, ...s.small, opacity: 0.8 }}>{k === d.priority ? 'Prioridad estratégica. ' : ''}{rep.interpretations[k]}</Text>
            </View>
          ))}
        </View>

        <View style={{ ...s.rule, flexDirection: 'row' }}>
          <View style={{ flex: 1, paddingRight: 14 }}>
            <Text style={s.label}>Fortaleza principal</Text>
            <Text style={{ ...s.serif, fontSize: 13, marginTop: 2 }}>{NAMES[rep.strength.dim]}</Text>
            <Text style={{ ...s.small, opacity: 0.8 }}>{rep.strength.text}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>Oportunidad estratégica</Text>
            <Text style={{ ...s.serif, fontSize: 13, marginTop: 2 }}>{NAMES[rep.opportunity.dim]}</Text>
            <Text style={{ ...s.small, opacity: 0.8 }}>{rep.opportunity.text}</Text>
          </View>
        </View>
        <Text style={{ position: 'absolute', bottom: 28, left: 40, right: 40, fontSize: 6.5, opacity: 0.6 }}>
          Autodiagnóstico estratégico orientativo basado en autopercepción. No ha sido validado científicamente, no es una certificación y no mide el valor personal. Metodología {rep && 'Método CODE 2.1'}.
        </Text>
      </Page>

      {/* ─────────── Página 02 — Your Brand Roadmap ─────────── */}
      <Page size="A4" style={s.page2}>
        <Header right="Your Brand Roadmap · 02" fg={p2fg} />
        <View style={{ flexDirection: 'row', marginTop: 16 }}>
          <View style={{ flex: 1, paddingRight: 14 }}>
            <Text style={s.label}>Your Strategic Priority · {NAMES[d.priority]}</Text>
            <Text style={{ ...s.serif, fontSize: 19, marginTop: 4, lineHeight: 1.15 }}>{rep.priority.headline}</Text>
            <Text style={{ ...s.small, marginTop: 4, opacity: 0.85 }}>{rep.priority.benefit}</Text>
          </View>
          <Compass />
        </View>
        <Text style={{ fontSize: 7, opacity: 0.65, marginTop: 4 }}>La brújula indica la dimensión estratégica que conviene priorizar en esta etapa.</Text>

        <View style={s.rule}>
          <Text style={s.label}>Propuesta preliminar de valor</Text>
          <Text style={{ ...s.serif, fontSize: 13, marginTop: 3, lineHeight: 1.25 }}>{d.positioning ?? rep.positioning}</Text>
          <Text style={{ fontSize: 7, opacity: 0.65, marginTop: 2 }}>Borrador inicial para trabajar tu propuesta de valor.</Text>
        </View>

        <View style={s.rule}>
          <Text style={s.label}>Territorio de posicionamiento</Text>
          <Text style={{ ...s.small, marginTop: 3 }}>{rep.territory?.text}</Text>
        </View>

        <View style={{ ...s.rule, flexDirection: 'row' }}>
          <View style={{ flex: 1.1, paddingRight: 14 }}>
            <Text style={s.label}>Tres acciones prioritarias</Text>
            {rep.actions.map((a, i) => (
              <View key={a} style={{ flexDirection: 'row', marginTop: 4 }} wrap={false}>
                <Text style={{ ...s.serif, width: 16, color: C.champagne }}>{`0${i + 1}`}</Text>
                <Text style={{ flex: 1, ...s.small }}>{a}</Text>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>Growth Strategy</Text>
            <Text style={{ ...s.serif, fontSize: 13, marginTop: 3 }}>{rep.growth.title}</Text>
            <Text style={{ ...s.small, opacity: 0.85 }}>{rep.growth.why}</Text>
            <Text style={{ ...s.label, marginTop: 6 }}>Canal sugerido</Text>
            <Text style={s.small}>{rep.channel.main}</Text>
          </View>
        </View>

        <View style={s.rule}>
          <Text style={s.label}>Brand Roadmap · 30 días</Text>
          <Route />
          <View style={{ flexDirection: 'row', marginTop: 2 }}>
            {rep.plan.map((w) => (
              <View key={w.week} style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ ...s.serif, fontSize: 10 }}>{`0${w.week} · ${w.name}`}</Text>
                <Text style={{ fontSize: 7.2, lineHeight: 1.35, opacity: 0.85, marginTop: 2 }}>{w.tasks[0]?.task}</Text>
              </View>
            ))}
          </View>
          <Text style={{ fontSize: 7, opacity: 0.65, marginTop: 4 }}>El plan completo, con todas las tareas y su seguimiento, está en tu Brand Compass digital: {d.siteUrl.replace(/^https?:\/\//, '')}/resultados (en el dispositivo donde hiciste el diagnóstico).</Text>
        </View>

        <View style={{ position: 'absolute', bottom: 32, left: 40, right: 40, borderTopWidth: 0.8, borderTopColor: C.champagne, paddingTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <View>
            <Text style={{ ...s.serif, fontSize: 12 }}>¿Querés trabajar tu dirección estratégica?</Text>
            <Text style={{ fontSize: 8, opacity: 0.8 }}>
              Solicitá una sesión estratégica con ANA CODE · Instagram {d.contact.instagram}{d.contact.whatsapp ? ` · WhatsApp +${d.contact.whatsapp}` : ''}{d.contact.email ? ` · ${d.contact.email}` : ''}
            </Text>
          </View>
          <Text style={{ fontSize: 7.5, letterSpacing: 2, color: C.champagne }}>IDENTITY. DIRECTION. POSITIONING.</Text>
        </View>
      </Page>
    </Document>
  );
  return pdf(doc).toBlob();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const reportFileName = (name: string) =>
  `My CODE Brand Compass - ${name.replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'diagnostico'}.pdf`;
