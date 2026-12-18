import { api, ErrorApi, RUTA_DE_PALETAS, type PaletasDeUniforme, type TonoDePaleta } from './api';

export interface Tono {
  slug: string;
  nombre: string;
  hex: string;
  enJuego: boolean;
  indice?: number;
}

const NOMBRES_CON_TILDE: Record<string, string> = {
  castano_oscuro: 'castaño oscuro',
  castano: 'castaño',
  castano_claro: 'castaño claro',
  triguena: 'trigueña',
  marron: 'marrón',
};

const estado = $state<{ paletas: PaletasDeUniforme | null; error: string | null }>({ paletas: null, error: null });
let pedido: Promise<PaletasDeUniforme | undefined> | undefined;

export function nombreDeTono(slug: string): string {
  return NOMBRES_CON_TILDE[slug] ?? slug.replaceAll('_', ' ');
}

function aTono(tono: TonoDePaleta): Tono {
  return { slug: tono.slug, nombre: nombreDeTono(tono.slug), hex: tono.color, enJuego: true, indice: tono.indice };
}

export function sinPaleta(slug: string): Tono {
  return { slug, nombre: nombreDeTono(slug), hex: 'transparent', enJuego: false };
}

export function fijarPaletas(paletas: PaletasDeUniforme): void {
  estado.paletas = paletas;
  estado.error = null;
}

export function fallaDePaletas(causa: unknown): void {
  estado.error = mensajeDePaletas(causa);
}

export function cargarPaletas(): Promise<PaletasDeUniforme | undefined> {
  pedido ??= api.paletas().then(
    (paletas) => {
      fijarPaletas(paletas);
      return paletas;
    },
    (causa) => {
      pedido = undefined;
      fallaDePaletas(causa);
      return undefined;
    },
  );
  return pedido;
}

export const errorDePaletas = (): string | null => estado.error;

export function mensajeDePaletas(causa: unknown): string {
  const motivo = causa instanceof ErrorApi || causa instanceof Error ? causa.message : 'sin respuesta';
  return `No se pudieron leer las paletas de colores de la API (${RUTA_DE_PALETAS}): ${motivo}. Sin ellas no se pueden pintar los tonos.`;
}

export const pieles = (): Tono[] => estado.paletas?.pieles.map(aTono) ?? [];
export const pelos = (): Tono[] => estado.paletas?.pelo_colores.map(aTono) ?? [];
export const telas = (): Tono[] => estado.paletas?.telas.map(aTono) ?? [];
