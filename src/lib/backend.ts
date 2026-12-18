const CABECERAS_REENVIADAS = ['accept', 'content-type', 'cf-access-jwt-assertion'];
const ORIGEN_LOCAL = 'http://127.0.0.1:8010';

export interface Entorno {
  BACKEND?: { fetch: typeof fetch };
  API_ORIGEN_LOCAL?: string;
}

export async function reenviarAlBackend(request: Request, ruta: string, entorno: Entorno): Promise<Response> {
  const entrante = new URL(request.url);
  const origen = entorno.BACKEND ? 'https://syv-pj-api.internal' : (entorno.API_ORIGEN_LOCAL ?? ORIGEN_LOCAL);
  const destino = new URL(`/${ruta}${entrante.search}`, origen);

  const cabeceras = new Headers();
  for (const nombre of CABECERAS_REENVIADAS) {
    const valor = request.headers.get(nombre);
    if (valor) cabeceras.set(nombre, valor);
  }

  const conCuerpo = request.method !== 'GET' && request.method !== 'HEAD';
  const pedido = new Request(destino, {
    method: request.method,
    headers: cabeceras,
    body: conCuerpo ? await request.arrayBuffer() : undefined,
  });

  const respuesta = entorno.BACKEND ? await entorno.BACKEND.fetch(pedido) : await fetch(pedido);
  return new Response(respuesta.body, {
    status: respuesta.status,
    headers: { 'content-type': respuesta.headers.get('content-type') ?? 'application/json' },
  });
}

export function lectorDelBackend(entorno: Entorno, cabeceras: Headers = new Headers()) {
  return async <T>(ruta: string): Promise<T> => {
    const [camino, consulta = ''] = ruta.split('?');
    const pedido = new Request(`https://syv-pj-mgr.internal/${consulta ? `?${consulta}` : ''}`, { headers: cabeceras });
    const respuesta = await reenviarAlBackend(pedido, camino.replace(/^\//, ''), entorno);
    if (!respuesta.ok) throw new Error(`${camino} respondió ${respuesta.status}`);
    return (await respuesta.json()) as T;
  };
}
