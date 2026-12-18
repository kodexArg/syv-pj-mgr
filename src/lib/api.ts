import type { Filtro } from './filtro';

export interface Identidad {
  slug: string | null;
  nombre: string;
  sobrenombre: string | null;
  rol?: string | null;
  especialidad: string | null;
  genero: string;
  edad: number;
}

export interface Personaje {
  identidad: Identidad;
  atributos: { cuerpo: number; mente: number; alma: number };
  tags: string[];
  historia: string | null;
  extras: Record<string, unknown> | null;
  metadatos?: { creado_en?: string; canonizado_en: string | null };
  retrato?: string | null;
  aspecto?: { piel?: number; color_pelo?: number; [paso: string]: unknown } | null;
  es_canon: boolean;
  fatiga_max: number;
  moral_max: number;
  fza_aportada: number;
  filiacion: { faccion: string; rango: string };
}

export type Pesos = Record<string, number>;

export interface Vestidura {
  fija?: string[];
  [zona: string]: Pesos | string[] | undefined;
}

export interface Variante {
  si: Record<string, string>;
  nombre: string;
  faccion?: string;
  subfaccion?: string;
  rango?: string;
  especialidad?: string;
  vestidura?: Vestidura;
}

export interface Puesto {
  orden: number;
  cantidad?: number;
  nombre: string;
  rango: string;
  especialidad: string | null;
  subfaccion?: string;
  vestidura?: Vestidura;
  variantes?: Variante[];
}

export interface EscuadraTipo {
  slug: string;
  title: string;
  faccion: string;
  subfaccion?: string;
  vestidura_base?: Vestidura;
  puestos: Puesto[];
}

export interface Rango {
  slug: string;
  nombre: string;
  faccion: string;
  atributos_base: { cuerpo: number; mente: number; alma: number };
}

export interface Faccion {
  slug: string;
  nombre: string;
}

export interface PedidoGeneracion {
  faccion: string;
  rango?: string;
  semilla?: string;
  tags?: string[];
}

export interface PlantelDeHojas {
  version: number;
  contrato: string;
  personajes: Personaje[];
}

export interface PuestoDeEscuadra {
  orden: number;
  nombre: string;
  rango: string | null;
  especialidad: string | null;
  restricciones: Filtro;
  personaje: string | null;
}

export interface Escuadra {
  slug: string;
  nombre: string;
  ejercito: string;
  restricciones: Filtro;
  puestos: PuestoDeEscuadra[];
  metadatos: { creado_en: string; canonizado_en: string | null; ultima_actualizacion: string | null };
}

export type BorradorDeEscuadra = Pick<Escuadra, 'nombre' | 'ejercito' | 'restricciones'> & {
  puestos: Omit<PuestoDeEscuadra, 'personaje'>[] | PuestoDeEscuadra[];
};

export interface EjercitoDeJuego {
  slug: string;
  nombre: string;
  faccion: string;
  desde: number;
  escuadras: string[];
}

export interface PaginaDePersonajes {
  total: number;
  pagina: number;
  por_pagina: number;
  personajes: Personaje[];
}

export interface PedidoDeAspecto {
  ejercito: string;
  puesto: string;
  sexo: 'Chica' | 'Chico';
  semilla: number;
  fijos: [string, string][];
}

export interface AspectoSorteado {
  semilla: number;
  aspecto: Record<string, unknown>;
  tags: string[];
}

export interface TonoDePaleta {
  indice: number;
  slug: string;
  nombre?: string;
  color: string;
}

export interface PaletasDeUniforme {
  telas: TonoDePaleta[];
  pelo_colores: TonoDePaleta[];
  pieles: TonoDePaleta[];
}

export const RUTA_DE_PALETAS = '/meta/uniforme/paletas';

export class ErrorApi extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

const BASE = '/api';

async function motivo(respuesta: Response, ruta: string): Promise<string> {
  try {
    const cuerpo = (await respuesta.json()) as { detail?: unknown };
    if (typeof cuerpo.detail === 'string') return cuerpo.detail;
  } catch {
    return `${ruta.split('?')[0]} respondió ${respuesta.status}`;
  }
  return `${ruta.split('?')[0]} respondió ${respuesta.status}`;
}

async function pedir<T>(ruta: string, inicio: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(`${BASE}${ruta}`, { ...inicio, headers: { accept: 'application/json', ...inicio.headers } });
  if (!respuesta.ok) throw new ErrorApi(respuesta.status, await motivo(respuesta, ruta));
  if (respuesta.status === 204) return undefined as T;
  return respuesta.json() as Promise<T>;
}

function conCuerpo<T>(metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
  return pedir<T>(ruta, {
    method: metodo,
    headers: cuerpo === undefined ? {} : { 'content-type': 'application/json' },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
}

function obtener<T>(ruta: string, parametros?: URLSearchParams): Promise<T> {
  const consulta = parametros && [...parametros].length ? `?${parametros}` : '';
  return pedir<T>(`${ruta}${consulta}`);
}

function parametrosDe(filtro: Filtro, extra: Record<string, string | number | undefined> = {}): URLSearchParams {
  const parametros = new URLSearchParams();
  for (const [clave, valor] of Object.entries({ ...filtro, ...extra })) {
    if (valor === undefined || valor === null || valor === '') continue;
    if (Array.isArray(valor)) for (const tag of valor) parametros.append('tag', tag);
    else parametros.set(clave, String(valor));
  }
  return parametros;
}

export const api = {
  paletas: () => obtener<PaletasDeUniforme>(RUTA_DE_PALETAS),
  escuadrasTipo: () => obtener<EscuadraTipo[]>('/meta/escuadra'),
  rangos: () => obtener<Rango[]>('/meta/rangos'),
  facciones: () => obtener<Faccion[]>('/meta/facciones'),
  catalogo: (categoria: string) => obtener<Record<string, unknown>[]>(`/meta/${categoria}`),
  generar: (pedido: PedidoGeneracion) => {
    const parametros = new URLSearchParams({ faccion: pedido.faccion });
    if (pedido.rango) parametros.set('rango', pedido.rango);
    if (pedido.semilla) parametros.set('semilla', pedido.semilla);
    for (const tag of pedido.tags ?? []) parametros.append('tag', tag);
    return obtener<Personaje>('/generar', parametros);
  },
  personaje: (slug: string) => obtener<Personaje>(`/personaje/${encodeURIComponent(slug)}`),
  retratoDe: (slug: string) => `${BASE}/personaje/${encodeURIComponent(slug)}/retrato`,
  canonizar: (personaje: Personaje) => conCuerpo<Personaje>('POST', '/canonizar', personaje),
  canonizarVarios: (personajes: Personaje[]) => conCuerpo<Personaje[]>('POST', '/canonizar', personajes),
  personajes: (filtro: Filtro, pagina = 1, por_pagina = 200) =>
    obtener<PaginaDePersonajes>('/personajes', parametrosDe(filtro, { pagina, por_pagina })),
  aspecto: (pedido: PedidoDeAspecto) => {
    const parametros = new URLSearchParams({ ejercito: pedido.ejercito, puesto: pedido.puesto, sexo: pedido.sexo, semilla: String(pedido.semilla) });
    for (const [paso, valor] of pedido.fijos) parametros.append('fijo', `${paso}:${valor}`);
    return obtener<AspectoSorteado>('/aspecto', parametros);
  },
  ejercitos: () => obtener<EjercitoDeJuego[]>('/ejercitos'),
  escuadras: (ejercito?: string) => obtener<Escuadra[]>('/escuadras', parametrosDe({}, { ejercito })),
  escuadra: (slug: string) => obtener<Escuadra>(`/escuadra/${encodeURIComponent(slug)}`),
  crearEscuadra: (borrador: Partial<BorradorDeEscuadra>, desde?: string) =>
    conCuerpo<Escuadra>('POST', `/escuadras${desde ? `?desde=${encodeURIComponent(desde)}` : ''}`, borrador),
  guardarEscuadra: (slug: string, borrador: BorradorDeEscuadra) => conCuerpo<Escuadra>('PUT', `/escuadra/${encodeURIComponent(slug)}`, borrador),
  borrarEscuadra: (slug: string) => conCuerpo<void>('DELETE', `/escuadra/${encodeURIComponent(slug)}`),
  asignarPuesto: (slug: string, orden: number, personaje: string | null) =>
    conCuerpo<Escuadra>('PUT', `/escuadra/${encodeURIComponent(slug)}/puesto/${orden}`, { personaje }),
  canonizarEscuadra: (slug: string) => conCuerpo<Escuadra>('POST', `/escuadra/${encodeURIComponent(slug)}/canonizar`),
  hojas: (parametros: URLSearchParams) => {
    parametros.set('formato', 'hoja');
    return obtener<PlantelDeHojas>('/plantel', parametros);
  },
};
