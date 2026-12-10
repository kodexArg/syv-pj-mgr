# syv-pj-mgr

Gestor de personajes del universo _Subordinación y Valor_. Es un front Astro 7 sobre Cloudflare Workers que consume la API [`syv-pj-api`](https://github.com/kodexArg/syv-pj-api) por Service Binding. Cómo puede ser y verse un personaje lo define [`syv-pj`](https://github.com/kodexArg/syv-pj); este repo solo lo presenta y lo compone.

## Qué hay

- `/`: entrada del gestor, con un acceso por juego.
- `/cadena-de-mando`: el juego _Cadena de Mando_, limitado a sus dos ejércitos (Confederación y Ejército Rojo).
- `/cadena-de-mando/ejercito`: creador de ejército. Llena las dos escuadras tipo de 16 puestos (32 personajes), re-sortea por casilla y manda cada una a editar.
- `/cadena-de-mando/personaje`: creador de personaje. Todo nace al azar; cada aspecto se fija o se libera y lo libre se vuelve a sortear. Abierto desde una casilla, el rol y el ejército quedan bloqueados.
- `/briefcase`: catálogo de componentes.

## Requisitos

- [pnpm](https://pnpm.io/installation). Node no se instala a mano: pnpm lo descarga según `devEngines`.
- Para desarrollo local, la API corriendo en `http://127.0.0.1:8010` (ver el README de `syv-pj-api`).

## Comandos

- `pnpm dev`: servidor local; `/api/*` va a la API local.
- `pnpm build`: build a `dist/` (páginas estáticas + Worker con el proxy `/api/*`).
- `pnpm preview`: sirve el build local.

## Documentación

- [PRD](docs/PRD.md): misión y objetivo.
- [Architecture](docs/ARCHITECTURE.md): organización del código y prácticas.
- [Infrastructure](docs/INFRASTRUCTURE.md): Cloudflare, Access y publicación.
- [Requirements](docs/REQUIREMENTS.md): stack y versiones exactas.
- [AGENTS.md](AGENTS.md): instrucciones para agentes (`CLAUDE.md` apunta acá).
