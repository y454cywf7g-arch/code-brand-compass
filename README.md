# CODE Brand Compass by ANA CODE

**ANA CODE** (marca) · **Método CODE 2.1** (metodología) · **CODE Brand Compass** (producto) · **CODE Index** (medición 0–100) · **ANA CODE Studio — CODE Intelligence** (gestión).

Experiencia del participante organizada en módulos: **CODE Identity** · **CODE Diagnostic** · **CODE Growth** · **Brand Roadmap**.

---

## 1. Registro del estado real de implementación

Leyenda: ✅ desarrollado y probado acá · 🟡 desarrollado, falta probarlo con tus cuentas reales · ⏳ pendiente de desarrollo · 🔑 necesita una configuración tuya

| Área | Estado | Notas |
|---|---|---|
| Landing (hero, identificación, Método CODE interactivo, módulos, vista previa, sobre ANA CODE, cómo funciona, CTA, footer) | ✅ | Recorrida en móvil y escritorio, sin errores de JavaScript |
| Landing de evento `/evento/[slug]` | ✅ / 🟡 | Sin base de datos muestra la landing genérica; con Supabase lee nombre y estado del evento |
| Registro + 3 consentimientos separados (procesar · comercial · analítica) | ✅ | El comercial no condiciona el resultado |
| Cuestionario (16 afirmaciones + 10 complementarias, progreso, guardado temporal, volver atrás, saltar pausas) | ✅ | |
| Motor de puntuación (fórmula, niveles sin redondear, perfiles) | ✅ | 10 pruebas automáticas, incluido el caso obligatorio 56,25 |
| Motor de prioridad (empates por objetivo → dificultad → C,O,D,E; dependencias; explicación guardada) | ✅ | |
| Motor de recomendaciones (interpretaciones, fortaleza, oportunidad, propuesta de valor, territorio, acciones, canal, crecimiento, plan 30 días) | ✅ | Reglas deterministas, sin IA |
| Resultados (secuencia editorial + navegación por módulos) | ✅ | |
| Biblioteca gráfica: BrandCompass, CodeIndexGauge, BrandDNARadar, DimensionProgress, PositioningMap, BrandRoadmap, GrowthStrategyDiagram, StrategicPriorityCard | ✅ | SVG con datos reales |
| BrandEvolutionChart, ConversionFunnel gráfico, MethodCodeDiagram dedicado | ⏳ | El Studio ya muestra la diferencia entre diagnósticos y un embudo en tabla |
| Informe PDF de 2 páginas A4 (vectorial, texto seleccionable, tipografías oficiales, modo ahorro de tinta) | ✅ | Generado y verificado: 2 páginas, texto extraíble |
| Guardado atómico (participante + consentimientos + diagnóstico + respuestas en una sola transacción, idempotente) | ✅ / 🟡 | Probado en PostgreSQL 16 real; falta la prueba contra tu Supabase |
| Sincronización sin pérdidas (cola durable, reintentos, confirmación solo con ID del servidor, estado visible) | ✅ | Probado sin conexión al servidor: el diagnóstico queda en cola |
| ANA CODE Studio: acceso privado, Overview, participantes, filtros, ficha, notas, seguimiento, CRM Kanban, anonimizar | 🟡 🔑 | Compila y las rutas están protegidas (probado: 401/redirección). El acceso con usuario real necesita Supabase Auth |
| Exportación CSV para Excel (`;`, BOM UTF-8, protección contra fórmulas) | 🟡 🔑 | |
| Eventos + QR PNG/SVG desde el Studio | 🟡 🔑 | El QR usa `NEXT_PUBLIC_SITE_URL` |
| Analítica propia (landing_view … consultation_requested) | 🟡 | Sin terceros ni píxeles publicitarios |
| Privacidad (Ley 7593/2025) y condiciones | ✅ texto · 🔑 datos reales | Falta la revisión jurídica |
| Cuestionario de respaldo imprimible `/respaldo` | ✅ | Para contingencias en el workshop |
| Recuperación por enlace al correo, automatizaciones de correo | ⏳ 🔑 | Requiere Resend (tiene plan gratuito) |
| Gestor metodológico y de contenidos editable desde el Studio | ⏳ | Hoy se edita en `lib/methodology.ts` y `lib/site.ts`, con versionado |
| Publicación en Vercel | 🔑 | **No está publicado todavía** |

## 2. Lo que necesita Ana (en orden)

1. **Supabase** → crear el proyecto `code-brand-compass` (región São Paulo).
   - *SQL Editor* → pegar y ejecutar `supabase/migrations/0001_code_brand_compass.sql`. Se puede ejecutar más de una vez.
   - *Authentication → Users → Add user*: tu correo y una contraseña segura.
   - En el *SQL Editor*, ejecutar: `insert into administrators (user_id, email) select id, email from auth.users where email = 'TU-CORREO';`
   - *Authentication → Sign In / Providers*: desactivar "Allow new users to sign up", así nadie más puede crear cuentas.
2. **GitHub** → crear un repositorio privado y subir esta carpeta.
3. **Vercel** → *Add New Project* → importar el repositorio → cargar las variables de `.env.example` → *Deploy*.
4. Con la URL de Vercel, cargarla en `NEXT_PUBLIC_SITE_URL` y volver a desplegar.
5. **Studio → Eventos**: completar el nombre, la fecha y el lugar reales del workshop, y descargar el QR (PNG para proyectar, SVG para imprimir).
6. **Datos legales reales** (responsable, correo, ciudad) y **revisión jurídica** de `/privacidad` y `/condiciones`.

## 3. Prueba de aceptación después de publicar (15 minutos)

1. Escanear el QR desde un iPhone y un Android, completar el diagnóstico y verificar que diga **"Diagnóstico guardado"**.
2. En el Studio: ver a la participante en Overview y Participantes, con su evento, consentimientos y respuestas.
3. Tocar "Solicitar una sesión estratégica": en el CRM tiene que pasar a **Interesado**.
4. Descargar el PDF desde el celular y desde la ficha del Studio.
5. Exportar el CSV y abrirlo en Excel.
6. Modo avión a mitad del diagnóstico → terminarlo → volver a conectar: tiene que guardarse una sola vez.

## 4. Pruebas realizadas (registro real)

- `npm test`: 10/10. Cubre la fórmula, todas en 1 y en 5, los límites de nivel, el caso obligatorio (75 · 62,5 · 37,5 · 50 → 56,25, Consolidación, Diferencial, X 56,25 · Y 50), los empates, las dependencias, los perfiles y que las recomendaciones cambien por sector y por tiempo disponible.
- SQL en PostgreSQL 16: la migración se ejecutó dos veces. Probé el guardado completo, el reintento idempotente, que las respuestas incompletas, la falta de consentimiento y los puntajes fuera de rango se rechacen sin dejar datos a medias, y que el rol anónimo no pueda ejecutar ni leer (`tests/sql/`).
- Navegador (Chrome, viewport de móvil): el recorrido completo desde `/evento/workshop-1`, la validación, el guardado temporal, la cola sin backend, el PDF descargado (2 páginas, texto seleccionable), la persistencia del roadmap y que las rutas del Studio estén protegidas.
- **No probado todavía:** Supabase real, Auth, Vercel, Safari en iPhone, Android físico y concurrencia.

## 5. Decisiones documentadas

- **Perfiles**: Exploración → *The Explorer* · Construcción → *The Architect* · Consolidación → *The Strategist* · Posicionamiento estratégico → *The Authority* · Expansión → *The Visionary*. Es una capa de lenguaje: no cambia fórmulas ni umbrales. Se edita en `lib/methodology.ts`.
- **Cuadrantes**: un valor exactamente igual a 50 pertenece al cuadrante superior o derecho (≥ 50).
- **Oportunidades comerciales**: *alta* cuando la persona pide una sesión; *media* cuando autorizó comunicaciones y declaró una necesidad compatible. Nunca se calcula por un puntaje bajo.
- **Fuentes** incluidas en el proyecto (@fontsource, OFL), así que no dependen de Google Fonts el día del evento.
- **Metodología** `code-2.1.1`: incorpora los textos del brief 3.0, sin cambios de fórmula. Cada diagnóstico guarda la versión con la que se calculó.

## 6. Contingencia en el workshop

- Proyectar el **QR y la URL corta** escrita debajo.
- Si falla internet, los resultados se calculan en el teléfono y el envío se reintenta solo. Nadie pierde su diagnóstico.
- Si falla el servidor, se usa **`/respaldo`** impreso: cuestionario y hoja de puntuación manual con las mismas fórmulas.
- Si falla el PDF, queda la vista `/informe` con la opción de imprimir.

## Desarrollo

```bash
npm install
cp .env.example .env.local
npm run dev     # http://localhost:3000
npm test
npm run build
```
