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

export class ErrorApi extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

const BASE = '/api';

async function obtener<T>(ruta: string, parametros?: URLSearchParams): Promise<T> {
  const consulta = parametros && [...parametros].length ? `?${parametros}` : '';
  const respuesta = await fetch(`${BASE}${ruta}${consulta}`, { headers: { accept: 'application/json' } });
  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, `${ruta} respondió ${respuesta.status}`);
  }
  return respuesta.json() as Promise<T>;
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
};
