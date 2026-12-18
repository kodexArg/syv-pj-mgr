import { api, type Personaje } from './api';
import { EJERCITOS, ejercitoDe, PUESTOS_POR_ESCUADRA, type Ejercito } from './cadena-de-mando';
import { idDeCasilla, type Casilla } from './escuadra';

const CATEGORIA_DE_PUESTO = 'cadena_de_mando';

export interface Canonizado {
  slug: string;
  casilla: string;
  numero: number;
  personaje: Personaje;
}

export function numeroDe(casilla: Casilla): number {
  const ejercito = ejercitoDe(casilla.faccion);
  if (!ejercito) throw new Error(`${casilla.faccion} no juega en Cadena de Mando`);
  return ejercito.desde + casilla.numero - 1;
}

function numeroEnTags(personaje: Personaje): number | undefined {
  const tag = personaje.tags.find((t) => t.startsWith(`${CATEGORIA_DE_PUESTO}/`));
  const numero = tag ? Number(tag.slice(CATEGORIA_DE_PUESTO.length + 1)) : NaN;
  return Number.isInteger(numero) ? numero : undefined;
}

function casillaDeNumero(numero: number): string | undefined {
  const ejercito = EJERCITOS.find((e: Ejercito) => numero >= e.desde && numero < e.desde + PUESTOS_POR_ESCUADRA);
  return ejercito ? idDeCasilla(ejercito.faccion, numero - ejercito.desde + 1) : undefined;
}

export function enSuPuesto(personaje: Personaje, casilla: Casilla): Personaje {
  const tags = personaje.tags.filter((t) => !t.startsWith(`${CATEGORIA_DE_PUESTO}/`));
  return { ...personaje, tags: [...tags, `${CATEGORIA_DE_PUESTO}/${numeroDe(casilla)}`] };
}

export function canonizar(personaje: Personaje, casilla: Casilla): Promise<Personaje> {
  return api.canonizar(enSuPuesto(personaje, casilla));
}

export class PlantelSinHojas extends Error {
  constructor(contrato: string) {
    super(`La API devolvió el plantel como «${contrato}», no como hojas`);
  }
}

async function hojasDelPlantel(parametros: URLSearchParams): Promise<Personaje[]> {
  const plantel = await api.hojas(parametros);
  if (plantel.contrato !== 'hoja') throw new PlantelSinHojas(plantel.contrato);
  return plantel.personajes;
}

function nuevaSemillaDePlantel(): string {
  return String(crypto.getRandomValues(new Uint32Array(1))[0] >>> 1);
}

function porCasilla(personajes: Personaje[]): Map<string, Personaje> {
  const ubicados = new Map<string, Personaje>();
  for (const personaje of personajes) {
    const numero = numeroEnTags(personaje);
    const casilla = numero === undefined ? undefined : casillaDeNumero(numero);
    if (casilla) ubicados.set(casilla, personaje);
  }
  return ubicados;
}

export async function sortearHojas(faccion?: string): Promise<Map<string, Personaje>> {
  const parametros = new URLSearchParams({ semilla: nuevaSemillaDePlantel() });
  const ejercito = faccion ? ejercitoDe(faccion) : undefined;
  if (ejercito) parametros.set('ejercito', ejercito.enPlantel);
  return porCasilla(await hojasDelPlantel(parametros));
}

export async function leerCanonizados(): Promise<Map<string, Canonizado>> {
  const canonizados = new Map<string, Canonizado>();
  let personajes: Personaje[];
  try {
    personajes = await hojasDelPlantel(new URLSearchParams({ canonizado: '1' }));
  } catch (causa) {
    if (causa instanceof PlantelSinHojas) return canonizados;
    throw causa;
  }
  for (const [casilla, personaje] of porCasilla(personajes)) {
    const slug = personaje.identidad.slug;
    if (slug) canonizados.set(casilla, { slug, casilla, numero: numeroEnTags(personaje)!, personaje });
  }
  return canonizados;
}
