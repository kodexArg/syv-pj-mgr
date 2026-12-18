# Infrastructure

Única fuente de las decisiones de infraestructura. Toda configuración nueva (base de datos, almacenamiento, colas, dominios, secretos) se decide y se registra acá.

## Plataforma

- Proveedor: Cloudflare, cuenta de kodexArg.
- Producto: Cloudflare Workers con static assets y renderizado a pedido.
- Configuración del Worker: `wrangler.jsonc` en la raíz; el adaptador `@astrojs/cloudflare` la completa al compilar (`main`, `assets`).

## Renderizado

- Adaptador `@astrojs/cloudflare`. Las páginas se prerenderizan; corren a pedido (`prerender = false`) solo `src/pages/api/[...ruta].ts` y `/briefcase`, que lee paletas y nombres de la API por el mismo Service Binding al renderizar.
- Las islas Svelte piden datos al propio sitio en `/api/*`; nunca llaman a la API por su hostname.

## Backend

- Service Binding `BACKEND` hacia el Worker `syv-pj-api` (misma cuenta). El proxy `/api/*` reenvía método, cuerpo y las cabeceras `accept`, `content-type` y `Cf-Access-Jwt-Assertion`.
- La API valida ese JWT (RS256, `aud`, email). Por eso `syv-pj-mgr.kodexarg.com` es un destino más de la **misma** aplicación de Access que `syv-pj-api.kodexarg.com`: el token del usuario sirve en los dos Workers.
- En `pnpm dev` el proxy va a `http://127.0.0.1:8010` (API local con `KDX_RUNTIME=local`).

## Acceso

- Aplicación de Access `syv-pj-api` en `kodexarg.cloudflareaccess.com`, con destinos `syv-pj-api.kodexarg.com` y `syv-pj-mgr.kodexarg.com`.
- Política única `Only gcavedal@gmail.com`: solo ese correo, con login de Google. Es una regla permanente del proyecto, no un estado provisorio.
- `workers_dev` y `preview_urls` en `false`: no hay hostname fuera de Access.

## Dominio

`syv-pj-mgr.kodexarg.com` como Custom Domain del Worker (`routes` en `wrangler.jsonc`).

## Publicación

- A mano, con Wrangler autenticado en la cuenta: `pnpm build` y luego `pnpm dlx wrangler@4.100.0 deploy`.
- `.github/workflows/deploy.yml` corre solo a pedido (Actions → Deploy → Run workflow) y necesita los secretos `CLOUDFLARE_API_TOKEN` (Workers Scripts Edit) y `CLOUDFLARE_ACCOUNT_ID`.
- Nunca se publica un hostname nuevo antes de sumarlo a la aplicación de Access.

## Estado y datos

- La verdad vive en la API (D1). El mgr solo guarda copias de lectura para que todo se vea al instante:
  - **`GET /api/arranque`** (`src/pages/api/arranque.ts`) junta en una sola respuesta todo lo que leen las páginas: personas, escuadras, escuadras tipo, rangos, facciones, ejércitos y paletas. Lo arma el Worker en paralelo por el Service Binding y lo guarda en la Cache API del borde (`caches.default`) más una copia en memoria del isolate. Si la copia tiene más de 15 s, la sirve igual y la rearma en segundo plano (`cfContext.waitUntil`). Responde con `ETag` y acepta `If-None-Match`.
  - Toda escritura que pasa por el proxy `/api/*` borra esa copia y la rearma en segundo plano. Una escritura hecha directo contra la API se ve en la próxima revalidación.
  - El navegador guarda la última respuesta en `localStorage` (`syv-pj-mgr/arranque/v1`, `src/lib/almacen.svelte.ts`). Con ella pinta sin esperar y revalida en segundo plano. La primera visita muestra el splash mientras llega la respuesta.
  - Las páginas navegan con `<ClientRouter />`, así que el almacén sigue vivo entre páginas y no se vuelve a pedir nada.
- `session: false`: el mgr no usa sesiones, así que no hay KV de sesiones.
- **Personas** son solo los canonizados (`GET /personajes`, paginado de a 200). Los filtros corren en el navegador con la misma semántica que el `filtro` de la API (`src/lib/filtro.ts`), para contar por opción al instante.
- **Generar** sortea hojas con `GET /plantel?formato=hoja` y las canoniza en lote con `POST /canonizar` al confirmar.
- **Escuadras** (`/escuadras`, `/escuadra/{slug}`): requisitos y puestos usan el mismo `filtro`; una persona ocupa una sola escuadra y la API responde 409 con el motivo si no cumple.
- **Ejércitos** (`GET /ejercitos`) son de solo lectura; `GET /plantel?canonizado=1` sale de la última escuadra canonizada de cada uno.
- La apariencia sale de los tags `piel/*`, `pelo/*` y `uniforme/<paso>/<valor>`, dibujada con las paletas de Cadena de Mando que sirve la API en `GET /meta/uniforme/paletas` (`src/lib/paletas.svelte.ts`). El mgr no guarda copia: si la API no las entrega, muestra el aviso y deja los tonos vacíos. Piel y pelo se toman primero por índice de `aspecto` (`piel`, `color_pelo`) y después por slug del tag.
- Los nombres visibles de rangos, facciones y ejércitos salen de `GET /meta/rangos`, `GET /meta/facciones` y `GET /ejercitos` (`src/lib/nombres.svelte.ts`); el mgr no los arma desde el slug. Si la API no responde, el aviso lo dice y se muestran los slugs tal cual.

## Variables de entorno

Ninguna.

## Sistemas operativos

El proyecto es igual de válido en Linux y en Windows.

- Node lo descarga pnpm según `devEngines`; no se usa el Node del sistema.
- Finales de línea: LF en todo el repo (`.gitattributes`).
- `CLAUDE.md` y `.claude/` son enlaces simbólicos a `AGENTS.md` y `.agents/`. En Windows, antes de clonar: activar el Modo de desarrollador y ejecutar `git config --global core.symlinks true`.
