import { RUTA_DE_PALETAS, type EjercitoDeJuego, type Escuadra, type EscuadraTipo, type Faccion, type PaginaDePersonajes, type PaletasDeUniforme, type Personaje, type Rango } from './api';

export interface Arranque {
  version: string;
  armado: string;
  personajes: Personaje[];
  escuadras: Escuadra[];
  tipos: EscuadraTipo[];
  rangos: Rango[];
  facciones: Faccion[];
  ejercitos: EjercitoDeJuego[];
  paletas: PaletasDeUniforme;
  etiquetas: Record<string, string>;
}

export type Lector = <T>(ruta: string) => Promise<T>;

const POR_PAGINA = 200;
const CATALOGOS = ['habilidad', 'aspecto', 'rasgo', 'entrenamiento', 'subfaccion', 'equipo', 'ascendencia'];

interface EntradaDeCatalogo {
  nombre?: string;
  tags?: string[];
}

async function etiquetasDeCatalogos(leer: Lector): Promise<Record<string, string>> {
  const listas = await Promise.all(CATALOGOS.map((c) => leer<EntradaDeCatalogo[]>(`/meta/${c}`).then((l) => [c, l] as const, () => [c, [] as EntradaDeCatalogo[]] as const)));
  const mapa: Record<string, string> = {};
  for (const [categoria, lista] of listas) {
    for (const entrada of lista) {
      const tag = entrada.tags?.find((t) => t.startsWith(`${categoria}/`));
      if (tag && entrada.nombre) mapa[tag] = entrada.nombre;
    }
  }
  return mapa;
}

async function huella(texto: string): Promise<string> {
  const digesto = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(digesto).slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function todosLosPersonajes(leer: Lector): Promise<Personaje[]> {
  const primera = await leer<PaginaDePersonajes>(`/personajes?pagina=1&por_pagina=${POR_PAGINA}`);
  const paginas = Math.ceil(primera.total / POR_PAGINA);
  const resto = await Promise.all(
    Array.from({ length: Math.max(0, paginas - 1) }, (_, i) => leer<PaginaDePersonajes>(`/personajes?pagina=${i + 2}&por_pagina=${POR_PAGINA}`)),
  );
  return [primera, ...resto].flatMap((pagina) => pagina.personajes);
}

export async function armarArranque(leer: Lector): Promise<Arranque> {
  const [personajes, escuadras, tipos, rangos, facciones, ejercitos, paletas, etiquetas] = await Promise.all([
    todosLosPersonajes(leer),
    leer<Escuadra[]>('/escuadras'),
    leer<EscuadraTipo[]>('/meta/escuadra'),
    leer<Rango[]>('/meta/rangos'),
    leer<Faccion[]>('/meta/facciones'),
    leer<EjercitoDeJuego[]>('/ejercitos'),
    leer<PaletasDeUniforme>(RUTA_DE_PALETAS),
    etiquetasDeCatalogos(leer),
  ]);
  const datos = { personajes, escuadras, tipos, rangos, facciones, ejercitos, paletas, etiquetas };
  return { version: await huella(JSON.stringify(datos)), armado: new Date().toISOString(), ...datos };
}
