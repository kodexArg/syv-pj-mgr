import { api, type Escuadra, type Personaje } from './api';
import { conTagDeCategoria, cumple, type Filtro } from './filtro';

const POR_PAGINA = 200;

export async function leerCanonizados(): Promise<Personaje[]> {
  const primera = await api.personajes({}, 1, POR_PAGINA);
  const paginas = Math.ceil(primera.total / POR_PAGINA);
  const resto = await Promise.all(Array.from({ length: Math.max(0, paginas - 1) }, (_, i) => api.personajes({}, i + 2, POR_PAGINA)));
  return [primera, ...resto].flatMap((pagina) => pagina.personajes);
}

export function slugDe(personaje: Personaje): string {
  return personaje.identidad.slug ?? '';
}

export function asignaciones(escuadras: Escuadra[]): Map<string, { escuadra: Escuadra; orden: number }> {
  const mapa = new Map<string, { escuadra: Escuadra; orden: number }>();
  for (const escuadra of escuadras) {
    for (const puesto of escuadra.puestos) {
      if (puesto.personaje) mapa.set(puesto.personaje, { escuadra, orden: puesto.orden });
    }
  }
  return mapa;
}

export type ClaveDeFaceta = 'faccion' | 'rango' | 'genero' | `tag:${string}`;

export function valorEn(personaje: Personaje, clave: ClaveDeFaceta): string | undefined {
  if (clave === 'genero') return personaje.identidad.genero;
  const categoria = clave.startsWith('tag:') ? clave.slice(4) : clave;
  return personaje.tags.find((t) => t.startsWith(`${categoria}/`))?.slice(categoria.length + 1);
}

export function sinFaceta(filtro: Filtro, clave: ClaveDeFaceta): Filtro {
  if (clave.startsWith('tag:')) return conTagDeCategoria(filtro, clave.slice(4), undefined);
  return { ...filtro, [clave]: undefined };
}

export function conFaceta(filtro: Filtro, clave: ClaveDeFaceta, valor: string | undefined): Filtro {
  if (clave.startsWith('tag:')) {
    const categoria = clave.slice(4);
    return conTagDeCategoria(filtro, categoria, valor ? `${categoria}/${valor}` : undefined);
  }
  return { ...filtro, [clave]: valor };
}

export function facetaElegida(filtro: Filtro, clave: ClaveDeFaceta): string | undefined {
  if (clave.startsWith('tag:')) {
    const categoria = clave.slice(4);
    return filtro.tags?.find((t) => t.startsWith(`${categoria}/`))?.slice(categoria.length + 1);
  }
  return filtro[clave as 'faccion' | 'rango' | 'genero'];
}

export function contar(personajes: Personaje[], filtro: Filtro, clave: ClaveDeFaceta): Map<string, number> {
  const base = sinFaceta(filtro, clave);
  const cuentas = new Map<string, number>();
  for (const personaje of personajes) {
    if (!cumple(personaje, base)) continue;
    const valor = valorEn(personaje, clave);
    if (valor) cuentas.set(valor, (cuentas.get(valor) ?? 0) + 1);
  }
  return cuentas;
}
