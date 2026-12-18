import type { Escuadra, Personaje } from './api';
import type { Arranque } from './arranque';
import { fijarNombres } from './nombres.svelte';
import { fijarPaletas } from './paletas.svelte';

const LLAVE = 'syv-pj-mgr/arranque/v3';
const RUTA = '/api/arranque';

const estado = $state<{ error: string | null; revalidando: boolean }>({ error: null, revalidando: false });
let datos = $state.raw<Arranque | null>(null);
let pedido: Promise<Arranque | undefined> | undefined;
let ultimaLectura = 0;
const PAUSA_MS = 10_000;

function aplicar(nuevos: Arranque): void {
  datos = nuevos;
  fijarNombres({ rangos: nuevos.rangos, facciones: nuevos.facciones, ejercitos: nuevos.ejercitos, etiquetas: nuevos.etiquetas });
  fijarPaletas(nuevos.paletas);
}

function persistir(): void {
  if (!datos) return;
  try {
    localStorage.setItem(LLAVE, JSON.stringify(datos));
  } catch {
    localStorage.removeItem(LLAVE);
  }
}

function leerGuardado(): void {
  if (datos || typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem('syv-pj-mgr/arranque/v1');
    localStorage.removeItem('syv-pj-mgr/arranque/v2');
    const texto = localStorage.getItem(LLAVE);
    if (texto) aplicar(JSON.parse(texto) as Arranque);
  } catch {
    localStorage.removeItem(LLAVE);
  }
}

function revalidar(): Promise<Arranque | undefined> {
  estado.revalidando = true;
  const previo = datos;
  pedido ??= fetch(RUTA, { headers: previo ? { 'if-none-match': `"${previo.version}"` } : {} })
    .then(async (respuesta) => {
      if (respuesta.status === 304 && previo) {
        ultimaLectura = Date.now();
        return previo;
      }
      if (!respuesta.ok) {
        const cuerpo = (await respuesta.json().catch(() => ({}))) as { detail?: string };
        throw new Error(cuerpo.detail ?? `la API respondió ${respuesta.status}`);
      }
      const nuevos = (await respuesta.json()) as Arranque;
      if (nuevos.version !== datos?.version) {
        aplicar(nuevos);
        persistir();
      }
      estado.error = null;
      ultimaLectura = Date.now();
      return nuevos;
    })
    .catch((causa) => {
      estado.error = `No se pudo leer la API (${RUTA}): ${causa instanceof Error ? causa.message : 'sin respuesta'}.${datos ? ' Se muestra lo último que se leyó.' : ''}`;
      return datos ?? undefined;
    })
    .finally(() => {
      estado.revalidando = false;
      pedido = undefined;
    });
  return pedido;
}

leerGuardado();

export function cargarArranque(): Promise<Arranque | undefined> {
  leerGuardado();
  if (datos && Date.now() - ultimaLectura < PAUSA_MS) return Promise.resolve(datos);
  const enCamino = revalidar();
  return datos ? Promise.resolve(datos) : enCamino;
}

export const arranque = (): Arranque | null => datos;
export const personajes = (): Personaje[] => datos?.personajes ?? [];
export const escuadras = (): Escuadra[] => datos?.escuadras ?? [];
export const errorDeArranque = (): string | null => estado.error;
export const revalidando = (): boolean => estado.revalidando;

function cambiar(parcial: Partial<Arranque>): void {
  if (!datos) return;
  datos = { ...datos, ...parcial, version: `${datos.version}+` };
  persistir();
}

export function ponerEscuadra(escuadra: Escuadra): void {
  const lista = escuadras();
  cambiar({ escuadras: lista.some((e) => e.slug === escuadra.slug) ? lista.map((e) => (e.slug === escuadra.slug ? escuadra : e)) : [escuadra, ...lista] });
}

export function quitarEscuadra(slug: string): void {
  cambiar({ escuadras: escuadras().filter((e) => e.slug !== slug) });
}

export function sumarPersonajes(nuevos: Personaje[]): void {
  const vistos = new Set(personajes().map((p) => p.identidad.slug));
  cambiar({ personajes: [...personajes(), ...nuevos.filter((p) => !vistos.has(p.identidad.slug))] });
}
