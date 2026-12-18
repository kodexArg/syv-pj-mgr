import { ErrorApi, type EjercitoDeJuego, type Faccion, type Rango } from './api';
import { FACCIONES_DE_JUEGO, type Ejercito } from './cadena-de-mando';

interface Nombres {
  rangos: Rango[];
  facciones: Faccion[];
  ejercitos: EjercitoDeJuego[];
  etiquetas?: Record<string, string>;
}

const RUTAS = '/meta/rangos, /meta/facciones y /ejercitos';

const estado = $state<{ nombres: Nombres | null; error: string | null }>({ nombres: null, error: null });

export function fijarNombres(nombres: Nombres): void {
  estado.nombres = nombres;
  estado.error = null;
}

export function mensajeDeNombres(causa: unknown): string {
  const motivo = causa instanceof ErrorApi || causa instanceof Error ? causa.message : 'sin respuesta';
  return `No se pudieron leer los nombres de rangos, facciones y ejércitos de la API (${RUTAS}): ${motivo}. Se muestran sus slugs.`;
}

export function fallaDeNombres(causa: unknown): void {
  estado.error = mensajeDeNombres(causa);
}


export const errorDeNombres = (): string | null => estado.error;

export function nombreDeRango(slug: string | null | undefined, faccion?: string): string {
  if (!slug) return '';
  const rangos = estado.nombres?.rangos ?? [];
  return (rangos.find((r) => r.slug === slug && r.faccion === faccion) ?? rangos.find((r) => r.slug === slug))?.nombre ?? slug;
}

export function nombreDeFaccion(slug: string): string {
  return estado.nombres?.facciones.find((f) => f.slug === slug)?.nombre ?? slug;
}

export function ejercitos(): Ejercito[] {
  return FACCIONES_DE_JUEGO.map((base) => {
    const deApi = estado.nombres?.ejercitos.find((e) => e.faccion === base.faccion);
    return { ...base, nombre: deApi?.nombre ?? base.slug, desde: deApi?.desde ?? 0 };
  });
}

export function ejercitoDe(faccion: string): Ejercito | undefined {
  return ejercitos().find((e) => e.faccion === faccion);
}

const TILDES: Record<string, string> = {
  caucasica: 'caucásica',
  castano: 'castaño',
  castano_oscuro: 'castaño oscuro',
  castano_claro: 'castaño claro',
  triguena: 'trigueña',
  marron: 'marrón',
  ejercito_regular: 'ejército regular',
};

export function conTildes(slug: string): string {
  return TILDES[slug] ?? slug.replaceAll('_', ' ');
}

export function nombreDeTag(tag: string): string {
  return estado.nombres?.etiquetas?.[tag] ?? conTildes(tag.slice(tag.lastIndexOf('/') + 1));
}
