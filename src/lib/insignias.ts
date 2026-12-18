const trazo = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const masa = 'fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const lleno = 'fill="currentColor"';

const hombrera = (marcas: string) => `<path d="M5.8 21.5V8.4L12 3l6.2 5.4v13.1z" ${masa}/><circle cx="12" cy="7.4" r="1.15" ${lleno}/>${marcas}`;

const sol = (cx: number, cy: number, r = 1.5) => {
  const rayos = [0, 60, 120, 180, 240, 300]
    .map((a) => {
      const rad = (a * Math.PI) / 180;
      const p = (k: number) => `${(cx + Math.cos(rad) * k).toFixed(2)} ${(cy + Math.sin(rad) * k).toFixed(2)}`;
      return `M${p(r + 0.9)}L${p(r + 2)}`;
    })
    .join('');
  return `<circle cx="${cx}" cy="${cy}" r="${r}" ${lleno}/><path d="${rayos}" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>`;
};

const estrella = (cx: number, cy: number, r: number) => {
  const puntos = Array.from({ length: 10 }, (_, i) => {
    const radio = i % 2 === 0 ? r : r * 0.45;
    const ang = (-90 + i * 36) * (Math.PI / 180);
    return `${(cx + Math.cos(ang) * radio).toFixed(2)} ${(cy + Math.sin(ang) * radio).toFixed(2)}`;
  });
  return `M${puntos.join('L')}Z`;
};

const casco = (extra = '') =>
  `<path d="M4.5 15.5c0-6.2 3.4-10 7.5-10s7.5 3.8 7.5 10z" ${masa}/><path d="M2.8 15.8h18.4" ${trazo}/><path d="M8.2 9.2c1-1.4 2.3-2 3.8-2" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.6"/>${extra}`;

export const INSIGNIAS = {
  'galones-sargento': hombrera(`<path d="M8.6 11.6h6.8M8.6 14.8h6.8M8.6 18h6.8" ${trazo}/>`),
  'galones-cabo-primero': hombrera(`<path d="M8.6 11.4l3.4 2.2 3.4-2.2M8.6 15.4l3.4 2.2 3.4-2.2" ${trazo}/>`),
  'galon-cabo': hombrera(`<path d="M8.6 13.8l3.4 2.2 3.4-2.2" ${trazo}/>`),
  sol: hombrera(sol(12, 15, 1.6)),
  'soles-2': hombrera(`${sol(12, 12.4, 1.2)}${sol(12, 17.8, 1.2)}`),
  'soles-3': hombrera(`${sol(12, 12, 1)}${sol(8.9, 17.6, 1)}${sol(15.1, 17.6, 1)}`),
  'estrella-llena': `<path d="${estrella(12, 12.6, 8.6)}" fill="currentColor" fill-opacity="0.9" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
  'casco-estrella': casco(`<path d="${estrella(12, 11.3, 2.6)}" ${lleno}/>`),
  estrella: `<circle cx="12" cy="12" r="9" ${trazo}/><path d="${estrella(12, 12.5, 5.6)}" ${masa}/>`,
  cruz: `<path d="M12 3v18M7 8.5h10" ${trazo} stroke-width="1.9"/><path d="M9.5 21h5" ${trazo}/>`,
  'cruz-medica': `<rect x="3.5" y="3.5" width="17" height="17" rx="3.5" ${trazo}/><path d="M10 7h4v3h3v4h-3v3h-4v-3H7v-4h3z" ${masa}/>`,
  sobre: `<rect x="3" y="5.5" width="18" height="13" rx="2" ${masa}/><path d="M3.8 6.8l8.2 6 8.2-6" ${trazo}/>`,
  mira: `<circle cx="12" cy="12" r="7" ${trazo}/><circle cx="12" cy="12" r="1.6" ${lleno}/><path d="M12 2.5v4.2M12 17.3v4.2M2.5 12h4.2M17.3 12h4.2" ${trazo}/>`,
  antena: `<path d="M12 12.5V21M8.5 21h7" ${trazo}/><circle cx="12" cy="10.5" r="2" ${masa}/><path d="M8 6.5a5.6 5.6 0 0 0 0 8M16 6.5a5.6 5.6 0 0 1 0 8M5.2 3.8a9.4 9.4 0 0 0 0 13.4M18.8 3.8a9.4 9.4 0 0 1 0 13.4" ${trazo}/>`,
  prismaticos: `<circle cx="6.8" cy="15.5" r="3.8" ${masa}/><circle cx="17.2" cy="15.5" r="3.8" ${masa}/><path d="M4.8 12.2L6.6 5.5h2.8l1.2 7.2M19.2 12.2l-1.8-6.7h-2.8l-1.2 7.2M10.6 14h2.8" ${trazo}/>`,
  casco: casco(),
  hombrera: hombrera(''),
  panuelo: `<path d="M3.5 6.2h17l-8.5 14z" ${masa}/><path d="M9 6.2l3 3.8 3-3.8" ${trazo}/><circle cx="12" cy="10.4" r="1" ${lleno}/>`,
  llave: `<path d="M15 3.5a5 5 0 0 0-4.7 6.7L3.6 16.9a1.4 1.4 0 0 0 0 2l1.5 1.5a1.4 1.4 0 0 0 2 0l6.7-6.7A5 5 0 0 0 20.5 9l-3 3-2.8-.7-.7-2.8 3-3A5 5 0 0 0 15 3.5z" ${masa}/>`,
  boina: `<path d="M2.8 14c.9-5.8 6.4-8.6 12.2-8.1 5.4.5 7.8 3.3 7.2 6.8z" ${masa}/><path d="M3.4 15h18.4" ${trazo}/><circle cx="7.8" cy="11" r="1.4" ${lleno}/>`,
  gorra: `<path d="M5 14.5c0-5.4 3-8.5 7-8.5s7 3.1 7 8.5z" ${masa}/><path d="M12 14.6h9.2c.8 0 1.2.9.6 1.4-1.3 1.1-4.2 1.6-7.4 1.4" ${trazo}/><path d="M12 6v8.5" fill="none" stroke="currentColor" stroke-width="1.1" stroke-opacity="0.6"/>`,
  'casco-lleno': `<path d="M4.5 15.5c0-6.2 3.4-10 7.5-10s7.5 3.8 7.5 10z" fill="currentColor" fill-opacity="0.85" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M2.8 15.8h18.4" ${trazo}/>`,
  'casco-medico': casco(`<path d="M12 8.2v4.6M9.7 10.5h4.6" ${trazo} stroke-width="1.6"/>`),
  cofia: `<path d="M4.5 21l1.2-9.5a6.3 6.3 0 0 1 12.6 0l1.2 9.5z" ${masa}/><path d="M8.2 12.5a3.8 4.2 0 1 0 7.6 0 3.8 4.2 0 1 0-7.6 0" ${trazo}/>`,
  'sin-pieza': `<circle cx="12" cy="12" r="8" ${trazo}/><path d="M6.4 17.6L17.6 6.4" ${trazo}/>`,
  camisa: `<path d="M8.2 3.8L12 6.6l3.8-2.8 4.7 3-2.2 4.3-2.3-1V20.5H8V10.1l-2.3 1-2.2-4.3z" ${masa}/><path d="M12 6.6v13.9M8.2 3.8l3.8 5 3.8-5" ${trazo}/>`,
  remera: `<path d="M8.6 4.2a3.4 2.4 0 0 0 6.8 0l5 2.6-2.2 4.3-2.3-1V20.5H8.1V10.1l-2.3 1-2.2-4.3z" ${masa}/>`,
  chaleco: `<path d="M8 3.8h2.6l1.4 3.2 1.4-3.2H16l2.2 5.2v11.5H5.8V9z" ${masa}/><path d="M8.5 13.5h3M12.5 13.5h3M8.5 13.5v3.5h3v-3.5M12.5 13.5v3.5h3v-3.5" ${trazo} stroke-width="1.3"/>`,
  pantalon: `<path d="M6.8 3.5h10.4l1.2 17H13.6L12 10.2l-1.6 10.3H5.6z" ${masa}/><path d="M6.8 6.5h10.4" ${trazo}/>`,
  'pantalon-corto': `<path d="M6.4 6h11.2l1.1 9h-5.1L12 10.5 10.4 15H5.3z" ${masa}/><path d="M6.4 8.6h11.2" ${trazo}/>`,
  retrato: `<rect x="4" y="3.5" width="16" height="17" rx="2.5" ${trazo}/><circle cx="12" cy="10" r="3" ${masa}/><path d="M7 18.2c1-2.6 2.8-3.8 5-3.8s4 1.2 5 3.8" ${trazo}/>`,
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
  patriota: 'panuelo',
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
