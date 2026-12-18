const trazo = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const relleno = 'fill="currentColor"';

const sol = (cx: number, cy: number, r = 2.6) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" ${relleno}/><path d="${[0, 45, 90, 135, 180, 225, 270, 315]
    .map((a) => {
      const rad = (a * Math.PI) / 180;
      const x1 = cx + Math.cos(rad) * (r + 1.1);
      const y1 = cy + Math.sin(rad) * (r + 1.1);
      const x2 = cx + Math.cos(rad) * (r + 2.6);
      const y2 = cy + Math.sin(rad) * (r + 2.6);
      return `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`;
    })
    .join('')}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>`;

export const INSIGNIAS = {
  'galones-sargento': `<path d="M4.5 7h15M6.5 12h11M8.5 17h7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  'galones-cabo-primero': `<path d="M5 5.5l7 4 7-4M5 10.5l7 4 7-4M5 15.5l7 4 7-4" ${trazo} stroke-width="2"/>`,
  'galon-cabo': `<path d="M4.5 12h15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
  sol: sol(12, 12, 3.2),
  'soles-2': `${sol(7.5, 12, 2.2)}${sol(16.5, 12, 2.2)}`,
  'soles-3': `${sol(5.5, 14, 1.8)}${sol(12, 9, 1.8)}${sol(18.5, 14, 1.8)}`,
  'estrella-llena': `<path d="M12 3.5l2.5 5.6 6 .5-4.6 4 1.4 5.9L12 16.4l-5.3 3.1 1.4-5.9-4.6-4 6-.5z" ${relleno}/>`,
  'casco-estrella': `<path d="M4 15c0-6 3.6-10 8-10s8 4 8 10z" ${trazo}/><path d="M2.5 15.5h19" ${trazo} stroke-width="2"/><path d="M12 7.6l.9 2 2.2.2-1.7 1.4.5 2.1-1.9-1.1-1.9 1.1.5-2.1-1.7-1.4 2.2-.2z" ${relleno}/>`,
  estrella: `<path d="M12 3.5l2.5 5.6 6 .5-4.6 4 1.4 5.9L12 16.4l-5.3 3.1 1.4-5.9-4.6-4 6-.5z" ${trazo}/>`,
  cruz: `<path d="M12 3v18M6.5 8.5h11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  'cruz-medica': `<path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z" ${trazo}/>`,
  sobre: `<rect x="3.5" y="6" width="17" height="12" rx="1.5" ${trazo}/><path d="M4 7l8 6 8-6" ${trazo}/>`,
  mira: `<circle cx="12" cy="12" r="6.5" ${trazo}/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5" ${trazo}/>`,
  antena: `<path d="M12 11v10M8.5 21h7M7.8 6.8a6 6 0 0 0 0 8.4M16.2 6.8a6 6 0 0 1 0 8.4M5 4a10 10 0 0 0 0 14M19 4a10 10 0 0 1 0 14" ${trazo} stroke-width="1.6"/><circle cx="12" cy="11" r="1.6" ${relleno}/>`,
  prismaticos: `<circle cx="7" cy="15" r="3.5" ${trazo}/><circle cx="17" cy="15" r="3.5" ${trazo}/><path d="M5 11.5l1.5-5.5h3L10.5 13M19 11.5L17.5 6h-3l-1 7M10.5 13.5h3" ${trazo}/>`,
  casco: `<path d="M4 15c0-6 3.6-10 8-10s8 4 8 10z" ${trazo}/><path d="M2.5 15.5h19" ${trazo} stroke-width="2"/>`,
  hombrera: `<rect x="6" y="4" width="12" height="16" rx="2" ${trazo}/><circle cx="12" cy="7.5" r="1.3" ${relleno}/>`,
  panuelo: `<path d="M3.5 6.5h17L12 19z" ${trazo}/><path d="M8 6.5L12 11l4-4.5" ${trazo} stroke-width="1.4"/>`,
  llave: `<path d="M14.5 4.5a4.5 4.5 0 0 0-4.2 6.1L4 17l3 3 6.4-6.3a4.5 4.5 0 0 0 6.1-4.2l-2.8 2.8-2.9-.6-.6-2.9z" ${trazo}/>`,
  boina: `<path d="M3 13.5c1-5.5 6.5-8 12-7.5 5.2.5 7.6 3.2 7 6.5L3.5 14.5z" ${relleno}/><circle cx="7.5" cy="11" r="1.3" fill="var(--color-canvas)"/>`,
  gorra: `<path d="M5 14c0-5 3-8 7-8s7 3 7 8z" ${relleno}/><path d="M11 14.5h11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  'casco-lleno': `<path d="M4 15c0-6 3.6-10 8-10s8 4 8 10z" ${relleno}/><path d="M2.5 15.5h19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  'casco-medico': `<path d="M4 15c0-6 3.6-10 8-10s8 4 8 10z" ${trazo}/><path d="M2.5 15.5h19" ${trazo} stroke-width="2"/><path d="M12 7.5v5M9.5 10h5" stroke="currentColor" stroke-width="1.8"/>`,
  cofia: `<path d="M5 20V11a7 7 0 0 1 14 0v9" ${trazo}/><path d="M5 11h14" ${trazo}/>`,
  'sin-pieza': `<circle cx="12" cy="12" r="7" ${trazo}/><path d="M7 17L17 7" ${trazo}/>`,
  camisa: `<path d="M8 4l4 3 4-3 4.5 3-2 4-2.5-1V20h-8v-10l-2.5 1-2-4z" ${trazo}/><path d="M12 7v13" ${trazo} stroke-width="1.2"/>`,
  remera: `<path d="M8.5 4.5a3.5 2.5 0 0 0 7 0l4.5 2.5-2 4-2.5-1V20h-7v-10l-2.5 1-2-4z" ${trazo}/>`,
  chaleco: `<path d="M8 4h2.5l1.5 3 1.5-3H16l2 5v11H6V9z" ${trazo}/><path d="M9 14h6" ${trazo}/>`,
  pantalon: `<path d="M7 3.5h10l1 16.5h-4.5L12 10l-1.5 10H6z" ${trazo}/>`,
  'pantalon-corto': `<path d="M6.5 6h11l1 8.5h-5L12 10l-1.5 4.5h-5z" ${trazo}/>`,
  retrato: `<rect x="4" y="3.5" width="16" height="17" rx="2" ${trazo}/><circle cx="12" cy="10" r="3" ${trazo}/><path d="M7 18c1-2.6 2.8-3.8 5-3.8s4 1.2 5 3.8" ${trazo}/>`,
} as const;

export type Insignia = keyof typeof INSIGNIAS;

const POR_RANGO: Record<string, Insignia> = {
  recluta: 'hombrera',
  soldado_linea: 'casco',
  cabo: 'galon-cabo',
  cabo_primero: 'galones-cabo-primero',
  sargento: 'galones-sargento',
  oficial_criptografo: 'sol',
  capellan: 'cruz',
  teniente: 'soles-2',
  coronel: 'soles-3',
  piquetero: 'panuelo',
  soldado_revolucionario: 'casco-estrella',
  tecnico_voluntario: 'llave',
  comisario: 'estrella',
  lider_revolucionario: 'estrella-llena',
};

const POR_FUNCION: [RegExp, Insignia][] = [
  [/m[eé]dic/i, 'cruz-medica'],
  [/capell/i, 'cruz'],
  [/cript|radio/i, 'antena'],
  [/estafeta|log[ií]stica/i, 'sobre'],
  [/apuntador|artiller/i, 'mira'],
  [/batidor|puntero/i, 'prismaticos'],
];

export function insigniaDeRango(rango: string | null | undefined): Insignia {
  return (rango && POR_RANGO[rango]) || 'casco';
}

export function insigniaDePuesto(nombre: string, rango: string | null | undefined): Insignia {
  return POR_FUNCION.find(([patron]) => patron.test(nombre))?.[1] ?? insigniaDeRango(rango);
}

export function rangoDe(tags: string[]): string | undefined {
  return tags.find((t) => t.startsWith('rango/'))?.slice('rango/'.length);
}

export function insigniaDeCabeza(cabeza: string): Insignia {
  if (cabeza === 'casco') return 'casco-lleno';
  if (cabeza.startsWith('casco_medico')) return 'casco-medico';
  if (cabeza.startsWith('gorra')) return 'gorra';
  if (cabeza === 'boina') return 'boina';
  if (cabeza === 'cofia') return 'cofia';
  return 'sin-pieza';
}
