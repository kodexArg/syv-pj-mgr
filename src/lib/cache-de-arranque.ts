import { armarArranque, type Arranque } from './arranque';
import { lectorDelBackend, type Entorno } from './backend';

const CLAVE = 'https://syv-pj-mgr.internal/cache/arranque/v3';
const FRESCO_MS = 15_000;
const VIDA_S = 60 * 60 * 24 * 7;

let enMemoria: { datos: Arranque; armado: number } | undefined;
let enCurso: Promise<Arranque> | undefined;

function cacheDelBorde(): Cache | undefined {
  return (globalThis as { caches?: { default?: Cache } }).caches?.default;
}

async function guardar(datos: Arranque): Promise<void> {
  enMemoria = { datos, armado: Date.now() };
  await cacheDelBorde()
    ?.put(
      CLAVE,
      new Response(JSON.stringify(datos), {
        headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${VIDA_S}`, 'x-armado': String(enMemoria.armado) },
      }),
    )
    .catch(() => undefined);
}

function rearmar(entorno: Entorno, cabeceras: Headers): Promise<Arranque> {
  enCurso ??= armarArranque(lectorDelBackend(entorno, cabeceras))
    .then(async (datos) => {
      await guardar(datos);
      return datos;
    })
    .finally(() => {
      enCurso = undefined;
    });
  return enCurso;
}

async function guardado(): Promise<{ datos: Arranque; armado: number } | undefined> {
  if (enMemoria) return enMemoria;
  const respuesta = await cacheDelBorde()?.match(CLAVE).catch(() => undefined);
  if (!respuesta) return undefined;
  enMemoria = { datos: (await respuesta.json()) as Arranque, armado: Number(respuesta.headers.get('x-armado') ?? 0) };
  return enMemoria;
}

export async function leerArranque(entorno: Entorno, cabeceras: Headers, esperar: (p: Promise<unknown>) => void): Promise<{ datos: Arranque; edad: number }> {
  const previo = await guardado();
  if (previo) {
    const edad = Date.now() - previo.armado;
    if (edad > FRESCO_MS) esperar(rearmar(entorno, cabeceras).catch(() => undefined));
    return { datos: previo.datos, edad };
  }
  return { datos: await rearmar(entorno, cabeceras), edad: 0 };
}

export async function olvidarArranque(): Promise<void> {
  enMemoria = undefined;
  await cacheDelBorde()?.delete(CLAVE).catch(() => undefined);
}
