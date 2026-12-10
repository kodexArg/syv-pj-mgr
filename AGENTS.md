# syv-pj-mgr

Gestor de personajes de _Subordinación y Valor_: front Astro desplegado como Worker en Cloudflare, que consume `syv-pj-api` por Service Binding. Primer juego: _Cadena de Mando_ (Confederación y Ejército Rojo, 16 puestos por escuadra).

## Dominio

- `syv-pj` es la única fuente de verdad de cómo puede ser y verse un personaje. Este repo no inventa reglas: compone lo que devuelve la API.
- Los aspectos del creador salen de una fábrica (`src/lib/personaje/aspectos.ts`): un aspecto nuevo es una fábrica nueva en ese registro, no un caso especial en los componentes.
- Las islas Svelte llaman solo a `/api/*` del propio sitio (`src/lib/api.ts`).

## SSOT

- `AGENTS.md` y `.agents/` son la fuente de verdad. `CLAUDE.md` y `.claude/` son enlaces simbólicos a ellos: se edita siempre el original.
- Skills del proyecto: `.agents/skills/`. Permisos de agentes: `.agents/settings.json`.
- Diseño de interfaz: skills de UI/UX Pro Max (`ui-ux-pro-max` primero), copiadas sin cambios desde upstream. Este archivo y `docs/` mandan sobre ellas: ver [docs/requirements/ui-ux-pro-max.md](docs/requirements/ui-ux-pro-max.md).

## Documentos obligatorios

Leer antes de trabajar, en este orden:

1. [docs/PRD.md](docs/PRD.md): misión y objetivo. Agnóstico, solo referencia a los demás.
2. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): organización del código y prácticas.
3. [docs/INFRASTRUCTURE.md](docs/INFRASTRUCTURE.md): plataforma, entornos, variables y toda decisión de infraestructura.
4. [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md): stack y versiones exactas.

Ninguno de estos documentos define páginas, menús ni diseño concreto: eso se expresa en el código.

## Reglas

- **Siempre detrás de Zero Trust, solo `gcavedal@gmail.com`.** Todo hostname del proyecto es un destino de la app de Access `syv-pj-api` (política única: ese correo, login con Google). Nunca se publica un hostname, ruta o Worker nuevo antes de sumarlo a esa app; `workers_dev` y `preview_urls` quedan en `false`. Ver [docs/INFRASTRUCTURE.md](docs/INFRASTRUCTURE.md#acceso).

- Se programa en Astro. Svelte solo para interactividad en el cliente; React solo para integrar componentes existentes de ese ecosistema.
- Todo es un componente reutilizable y parametrizado. Toda página usa un layout.
- Código sin comentarios.
- Linux y Windows por igual: nada de comandos ni rutas propios de un solo sistema.
- Usar `pnpm`, nunca el `node` del sistema.
- Antes de usar una biblioteca, leer su página en [docs/requirements/](docs/requirements/README.md).
- Los colores y radios salen de los tokens de `src/styles/global.css`; no se escriben colores ni radios sueltos en los componentes.
- Todo componente de `src/components/` se muestra también en el catálogo `/briefcase`, en el mismo cambio.
- Una decisión de infraestructura nueva se registra primero en [docs/INFRASTRUCTURE.md](docs/INFRASTRUCTURE.md); una versión nueva, en [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) y su página de `docs/requirements/`, en el mismo commit.

## Git

- Rama principal: `main`. Todo cambio entra por PR desde una rama propia.
- Commits en formato Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
- Nunca se versionan `.env`, `dist/`, `.astro/` ni `.wrangler/`.

## Comandos

- `pnpm install`: dependencias; pnpm descarga el Node fijado en `devEngines`.
- `pnpm dev`: servidor local. En segundo plano: `pnpm astro dev --background` (`stop`, `status`, `logs`).
- `pnpm build`: build a `dist/`. Es la verificación mínima antes de cada commit.
- `pnpm preview`: sirve el build local.
- Publicar: a mano con `pnpm build` y `pnpm dlx wrangler@4.100.0 deploy`, siempre detrás de Cloudflare Access. Ver [docs/INFRASTRUCTURE.md](docs/INFRASTRUCTURE.md).
- `pnpm dev` necesita la API local en `http://127.0.0.1:8010`.

## Documentación de referencia

- Astro: https://docs.astro.build
- Cloudflare Workers: https://developers.cloudflare.com/workers/
