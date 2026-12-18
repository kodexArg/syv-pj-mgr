# Infrastructure

Única fuente de las decisiones de infraestructura. Toda configuración nueva (base de datos, almacenamiento, colas, dominios, secretos) se decide y se registra acá.

## Plataforma

- Proveedor: Cloudflare, cuenta de kodexArg.
- Producto: Cloudflare Workers con static assets y renderizado a pedido.
- Configuración del Worker: `wrangler.jsonc` en la raíz; el adaptador `@astrojs/cloudflare` la completa al compilar (`main`, `assets`).

## Renderizado

- Adaptador `@astrojs/cloudflare`. Las páginas se prerenderizan; solo `src/pages/api/[...ruta].ts` corre a pedido (`prerender = false`).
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

- El plantel del creador de ejército vive en `localStorage` del navegador (`syv-pj-mgr:cadena-de-mando:plantel:v1`). Es un borrador por visitante.
- Persistir personajes es tarea de la API (`POST /canonizar`, D1). Los sorteos en bloque del creador de ejército piden las hojas de `GET /plantel?formato=hoja`, que traen la vestidura de la escuadra y el tag `cadena_de_mando/<numero>`; el mgr las canoniza tal cual. Un personaje sorteado o editado de a uno recibe ese tag al canonizarse.
- El plantel canonizado se lee de la API (`GET /plantel?canonizado=1&formato=hoja`), no de `localStorage`. El contrato vive solo en `src/lib/canon.ts`.

## Variables de entorno

Ninguna.

## Sistemas operativos

El proyecto es igual de válido en Linux y en Windows.

- Node lo descarga pnpm según `devEngines`; no se usa el Node del sistema.
- Finales de línea: LF en todo el repo (`.gitattributes`).
- `CLAUDE.md` y `.claude/` son enlaces simbólicos a `AGENTS.md` y `.agents/`. En Windows, antes de clonar: activar el Modo de desarrollador y ejecutar `git config --global core.symlinks true`.
