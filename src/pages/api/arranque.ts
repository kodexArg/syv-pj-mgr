import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { leerArranque } from '../../lib/cache-de-arranque';

export const prerender = false;

export const GET: APIRoute = async ({ request, locals }) => {
  const contexto = (locals as { cfContext?: { waitUntil: (p: Promise<unknown>) => void } }).cfContext;
  try {
    const { datos, edad } = await leerArranque(import.meta.env.DEV ? {} : env, request.headers, (p) => (contexto ? contexto.waitUntil(p) : void p));
    if (request.headers.get('if-none-match') === `"${datos.version}"`) return new Response(null, { status: 304, headers: { etag: `"${datos.version}"` } });
    return new Response(JSON.stringify(datos), {
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store', etag: `"${datos.version}"`, 'x-edad-ms': String(edad) },
    });
  } catch (causa) {
    return new Response(JSON.stringify({ detail: causa instanceof Error ? causa.message : 'la API no respondió' }), { status: 502, headers: { 'content-type': 'application/json' } });
  }
};
