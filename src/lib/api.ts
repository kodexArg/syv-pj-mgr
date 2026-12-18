export interface Identidad {
  slug: string | null;
  nombre: string;
  sobrenombre: string | null;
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

export interface Escuadra {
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

export interface PedidoGeneracion {
  faccion: string;
  rango?: string;
  semilla?: string;
  tags?: string[];
}

export interface PersonajeDeBarraca {
  semilla?: number | string;
  identidad: { numero: number; ejercito: string; puesto: number; nombre: string; slug: string | null };
}

export interface PlantelBarraca {
  version: number;
  contrato: string;
  personajes: PersonajeDeBarraca[];
}

export class ErrorApi extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

const BASE = '/api';

async function pedir<T>(ruta: string, inicio: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(`${BASE}${ruta}`, { ...inicio, headers: { accept: 'application/json', ...inicio.headers } });
  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, `${ruta.split('?')[0]} respondió ${respuesta.status}`);
  }
  return respuesta.json() as Promise<T>;
}

function obtener<T>(ruta: string, parametros?: URLSearchParams): Promise<T> {
  const consulta = parametros && [...parametros].length ? `?${parametros}` : '';
  return pedir<T>(`${ruta}${consulta}`);
}

function enviar<T>(ruta: string, cuerpo: unknown): Promise<T> {
  return pedir<T>(ruta, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cuerpo) });
}

export const api = {
  escuadras: () => obtener<Escuadra[]>('/meta/escuadra'),
  rangos: () => obtener<Rango[]>('/meta/rangos'),
  catalogo: (categoria: string) => obtener<Record<string, unknown>[]>(`/meta/${categoria}`),
  generar: (pedido: PedidoGeneracion) => {
    const parametros = new URLSearchParams({ faccion: pedido.faccion });
    if (pedido.rango) parametros.set('rango', pedido.rango);
    if (pedido.semilla) parametros.set('semilla', pedido.semilla);
    for (const tag of pedido.tags ?? []) parametros.append('tag', tag);
    return obtener<Personaje>('/generar', parametros);
  },
  personaje: (slug: string) => obtener<Personaje>(`/personaje/${encodeURIComponent(slug)}`),
  canonizar: (personaje: Personaje) => enviar<Personaje>('/canonizar', personaje),
  plantel: (parametros: URLSearchParams) => obtener<PlantelBarraca>('/plantel', parametros),
};
