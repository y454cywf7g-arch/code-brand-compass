// Configuración central de la marca y del producto.
// Arquitectura: ANA CODE (marca) · Método CODE 2.1 (metodología) · CODE Brand Compass (producto)
// · Brand Compass Score (medición 0–100) · ANA CODE Studio — CODE Intelligence (gestión).
export const site = {
  brand: 'ANA CODE',
  product: 'CODE Brand Compass',
  productFull: 'CODE Brand Compass by ANA CODE',
  metric: 'Brand Compass Score',
  method: 'Método CODE 2.1',
  studio: 'ANA CODE Studio',
  studioModule: 'CODE Intelligence',
  tagline: 'Identity. Direction. Positioning.',
  instagram: 'https://instagram.com/anacodepy',
  instagramHandle: '@anacodepy',
  // Datos de contacto reales (configurar en Vercel). Vacío = no se muestra.
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'anacodework@gmail.com',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || '', // pendiente: línea de WhatsApp de ANA CODE // formato internacional, solo dígitos
  whatsappMessage: 'Hola ANA CODE, completé mi diagnóstico en CODE Brand Compass y quiero solicitar una sesión estratégica.',
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || '',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://code-brand-compass.vercel.app',
  legal: {
    // Completar con los datos reales del responsable antes de publicar.
    owner: process.env.NEXT_PUBLIC_LEGAL_OWNER || 'Ana Belén Benegas Matiauda (ANA CODE)',
    city: process.env.NEXT_PUBLIC_LEGAL_CITY || 'Lambaré, Paraguay',
    policyVersion: 'privacidad-2026-12-v1',
  },
  photo: '/brand/ana.jpg', // foto de Ana (Content Creator)
  seal: '/brand/sello.png', // sello original (Content Creator)
  avatar: '/brand/avatar-realista.jpg', // avatar de acompañamiento (Content Creator)
  crowd: '/brand/ana-multitud.jpg', // Ana destacándose entre la multitud (Content Creator)
  about: {
    // Solo trayectoria declarada. Sin certificaciones terminadas, clientes ni testimonios inventados.
    years: [
      { n: '10', label: 'años en ventas digitales' },
      { n: '5', label: 'años en marketing político' },
    ],
    training: ['Formación en asesoría de imagen', 'Coaching ejecutivo (en curso)', 'Certificación en coaching de negocios (en proceso)'],
  },
};

/** Módulos de la experiencia del participante (y su lugar en el informe). */
export const MODULES = {
  identity: { name: 'CODE Identity', desc: 'Quién sos, qué querés construir y tu propuesta preliminar de valor.' },
  diagnostic: { name: 'CODE Diagnostic', desc: 'Tu Brand Compass Score, tu Brand DNA y tu prioridad estratégica.' },
  growth: { name: 'CODE Growth', desc: 'Tu mapa de posicionamiento, canal recomendado y estrategia orgánico y pauta.' },
  roadmap: { name: 'Brand Roadmap', desc: 'Tu plan de 30 días, con tareas y seguimiento.' },
} as const;

export const waLink = () =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(site.whatsappMessage)}` : '';
