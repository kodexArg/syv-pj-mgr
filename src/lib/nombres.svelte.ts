import { ErrorApi, type EjercitoDeJuego, type Faccion, type Rango } from './api';
import { FACCIONES_DE_JUEGO, type Ejercito } from './cadena-de-mando';
import { pelos, pieles } from './paletas.svelte';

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

export function nombreDeTag(tag: string): string {
  const [categoria, slug] = [tag.slice(0, tag.indexOf('/')), tag.slice(tag.lastIndexOf('/') + 1)];
  const tono = categoria === 'piel' ? pieles().find((t) => t.slug === slug) : categoria === 'pelo' ? pelos().find((t) => t.slug === slug) : undefined;
  if (tono) return tono.nombre;
  return estado.nombres?.etiquetas?.[tag] ?? tag.slice(tag.lastIndexOf('/') + 1).replaceAll('_', ' ');
}

export function ordenDeRango(slug: string): number {
  const rangos = estado.nombres?.rangos ?? [];
  const indice = rangos.findIndex((r) => r.slug === slug);
  return indice === -1 ? Number.MAX_SAFE_INTEGER : indice;
}
