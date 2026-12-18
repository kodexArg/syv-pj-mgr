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
}

export type Lector = <T>(ruta: string) => Promise<T>;

const POR_PAGINA = 200;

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
  const [personajes, escuadras, tipos, rangos, facciones, ejercitos, paletas] = await Promise.all([
    todosLosPersonajes(leer),
    leer<Escuadra[]>('/escuadras'),
    leer<EscuadraTipo[]>('/meta/escuadra'),
    leer<Rango[]>('/meta/rangos'),
    leer<Faccion[]>('/meta/facciones'),
    leer<EjercitoDeJuego[]>('/ejercitos'),
    leer<PaletasDeUniforme>(RUTA_DE_PALETAS),
  ]);
  const datos = { personajes, escuadras, tipos, rangos, facciones, ejercitos, paletas };
  return { version: await huella(JSON.stringify(datos)), armado: new Date().toISOString(), ...datos };
}
