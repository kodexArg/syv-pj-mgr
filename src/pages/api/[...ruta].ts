import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { reenviarAlBackend } from '../../lib/backend';
import { leerArranque, olvidarArranque } from '../../lib/cache-de-arranque';

export const prerender = false;

export const ALL: APIRoute = async ({ request, params, locals }) => {
  const entorno = import.meta.env.DEV ? {} : env;
  const escribe = request.method !== 'GET' && request.method !== 'HEAD';
  const cabeceras = new Headers(request.headers);
  const respuesta = await reenviarAlBackend(request, params.ruta ?? '', entorno);
  if (escribe && respuesta.ok) {
    await olvidarArranque();
    const contexto = (locals as { cfContext?: { waitUntil: (p: Promise<unknown>) => void } }).cfContext;
    const rearmado = leerArranque(entorno, cabeceras, () => undefined).catch(() => undefined);
    if (contexto) contexto.waitUntil(rearmado);
  }
  return respuesta;
};
