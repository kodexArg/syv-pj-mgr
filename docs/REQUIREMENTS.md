# Requirements

Stack con versiones exactas. Toda dependencia nueva se agrega acá en el mismo cambio que la introduce, junto con su página en [requirements/](./requirements/README.md).

## Herramientas

- Node.js 26.14.0 (gestionado por pnpm vía `devEngines`) · [node-pnpm.md](./requirements/node-pnpm.md)
- pnpm 12.25.1 · [node-pnpm.md](./requirements/node-pnpm.md)
- TypeScript 6.0.3 · [typescript.md](./requirements/typescript.md)

## Template base

- Astroplate 6.2.1, commit `501646d` (MIT, Zeon Studio): referencia de patrones y componentes, no dependencia instalada · [astroplate.md](./requirements/astroplate.md)

## Skills de agentes

- UI/UX Pro Max 2.15.0, commit `eceaaca` (MIT, Next Level Builder): siete skills de diseño en `.agents/skills/`, copiadas sin cambios · [ui-ux-pro-max.md](./requirements/ui-ux-pro-max.md)

## Plataforma

- Cloudflare Workers con static assets y renderizado a pedido (`wrangler.jsonc`) · [cloudflare.md](./requirements/cloudflare.md)
- Adaptador `@astrojs/cloudflare` 14.4.10 · [cloudflare.md](./requirements/cloudflare.md)

## Framework

- Astro 7.4.14 · [astro.md](./requirements/astro.md)

## Integraciones

- Tailwind CSS 4.3.5 (`@tailwindcss/vite` 4.3.5) · [tailwind.md](./requirements/tailwind.md)
- Svelte 5.60.0 (`@astrojs/svelte` 9.1.6) · [svelte.md](./requirements/svelte.md)
- React 19.3.1 y React DOM 19.3.1 (`@astrojs/react` 7.1.9) · [react.md](./requirements/react.md)
- Tipos de React: `@types/react` 19.3.3, `@types/react-dom` 19.3.0 · [react.md](./requirements/react.md)
