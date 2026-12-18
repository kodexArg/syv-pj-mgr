import type { Personaje } from './api';

export interface Filtro {
  faccion?: string;
  rango?: string;
  genero?: string;
  edad_min?: number;
  edad_max?: number;
  cuerpo_min?: number;
  cuerpo_max?: number;
  mente_min?: number;
  mente_max?: number;
  alma_min?: number;
  alma_max?: number;
  foto?: boolean;
  tags?: string[];
}

const ATRIBUTOS = ['cuerpo', 'mente', 'alma'] as const;

function slugsDe(personaje: Personaje, categoria: string): Set<string> {
  return new Set(personaje.tags.filter((t) => t.startsWith(`${categoria}/`)).map((t) => t.slice(categoria.length + 1)));
}

export function motivoDeRechazo(personaje: Personaje, filtro: Filtro): string | null {
  if (filtro.faccion && !slugsDe(personaje, 'faccion').has(filtro.faccion)) return `no es de la facción ${filtro.faccion}`;
  if (filtro.rango && !slugsDe(personaje, 'rango').has(filtro.rango)) return `no tiene el rango ${filtro.rango}`;
  if (filtro.genero && personaje.identidad.genero !== filtro.genero) return `no es de género ${filtro.genero}`;
  if (filtro.edad_min !== undefined && personaje.identidad.edad < filtro.edad_min) return `tiene menos de ${filtro.edad_min} años`;
  if (filtro.edad_max !== undefined && personaje.identidad.edad > filtro.edad_max) return `tiene más de ${filtro.edad_max} años`;
  for (const atributo of ATRIBUTOS) {
    const valor = personaje.atributos[atributo];
    const minimo = filtro[`${atributo}_min`];
    const maximo = filtro[`${atributo}_max`];
    if (minimo !== undefined && valor < minimo) return `${atributo} menor que ${minimo}`;
    if (maximo !== undefined && valor > maximo) return `${atributo} mayor que ${maximo}`;
  }
  if (filtro.foto !== undefined && Boolean(personaje.retrato) !== filtro.foto) return personaje.retrato ? 'con foto' : 'sin foto';
  const propios = new Set(personaje.tags);
  const faltante = (filtro.tags ?? []).find((tag) => !propios.has(tag));
  return faltante ? `no porta el tag ${faltante}` : null;
}

export function cumple(personaje: Personaje, filtro: Filtro): boolean {
  return motivoDeRechazo(personaje, filtro) === null;
}

export function combinar(...filtros: (Filtro | undefined)[]): Filtro {
  const salida: Filtro = {};
  const tags: string[] = [];
  for (const filtro of filtros) {
    for (const [clave, valor] of Object.entries(filtro ?? {})) {
      if (clave === 'tags') tags.push(...(valor as string[]));
      else if (valor !== undefined && valor !== null && valor !== '') Object.assign(salida, { [clave]: valor });
    }
  }
  if (tags.length) salida.tags = [...new Set(tags)];
  return salida;
}

export function tagDeCategoria(filtro: Filtro, categoria: string): string | undefined {
  return filtro.tags?.find((t) => t.startsWith(`${categoria}/`));
}

export function conTagDeCategoria(filtro: Filtro, categoria: string, tag: string | undefined): Filtro {
  const tags = (filtro.tags ?? []).filter((t) => !t.startsWith(`${categoria}/`));
  return { ...filtro, tags: tag ? [...tags, tag] : tags };
}

export function vacio(filtro: Filtro): boolean {
  return Object.entries(filtro).every(([clave, valor]) => (clave === 'tags' ? !(valor as string[]).length : valor === undefined));
}

export function limpio(filtro: Filtro): Filtro {
  return Object.fromEntries(
    Object.entries(filtro).filter(([clave, valor]) => (clave === 'tags' ? (valor as string[]).length : valor !== undefined && valor !== '')),
  ) as Filtro;
}
