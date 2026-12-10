import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { reenviarAlBackend } from '../../lib/backend';

export const prerender = false;

export const ALL: APIRoute = ({ request, params }) => reenviarAlBackend(request, params.ruta ?? '', import.meta.env.DEV ? {} : env);
