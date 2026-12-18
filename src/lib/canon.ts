import { api, type Personaje } from './api';
import { EJERCITOS, ejercitoDe } from './cadena-de-mando';
import { idDeCasilla, type Casilla } from './escuadra';

export const JUEGO = 'cadena_de_mando';

export interface LugarEnCadena {
  juego: typeof JUEGO;
  ejercito: string;
  numero: number;
  puesto: number;
}

export interface Canonizado {
  slug: string;
  casilla: string;
  lugar: LugarEnCadena;
}

export function lugarDe(casilla: Casilla): LugarEnCadena {
  const ejercito = ejercitoDe(casilla.faccion);
  if (!ejercito) throw new Error(`${casilla.faccion} no juega en Cadena de Mando`);
  return { juego: JUEGO, ejercito: ejercito.enPlantel, numero: ejercito.desde + casilla.numero - 1, puesto: casilla.numero };
}

export function patenteDe(personaje: Personaje | undefined): string | null {
  return personaje?.identidad.slug ?? null;
}

export function cuerpoDeCanonizacion(personaje: Personaje, lugar: LugarEnCadena): Personaje {
  return { ...personaje, extras: { ...personaje.extras, [JUEGO]: lugar } };
}

export function canonizar(personaje: Personaje, casilla: Casilla): Promise<Personaje> {
  return api.canonizar(cuerpoDeCanonizacion(personaje, lugarDe(casilla)));
}

function casillaDeLugar(ejercito: string, puesto: number): string | undefined {
  const propio = EJERCITOS.find((e) => e.enPlantel === ejercito);
  return propio ? idDeCasilla(propio.faccion, puesto) : undefined;
}

export async function leerCanonizados(): Promise<Map<string, Canonizado>> {
  const plantel = await api.plantel(new URLSearchParams({ canonizado: '1' }));
  const canonizados = new Map<string, Canonizado>();
  for (const { identidad } of plantel.personajes) {
    const casilla = casillaDeLugar(identidad.ejercito, identidad.puesto);
    if (!identidad.slug || !casilla) continue;
    canonizados.set(casilla, {
      slug: identidad.slug,
      casilla,
      lugar: { juego: JUEGO, ejercito: identidad.ejercito, numero: identidad.numero, puesto: identidad.puesto },
    });
  }
  return canonizados;
}
