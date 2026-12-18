# Rendering: static, on demand, server islands, streaming

Checked 2026-12-18.

Sources:

- On-demand rendering: https://docs.astro.build/en/guides/on-demand-rendering/
- Server islands: https://docs.astro.build/en/guides/server-islands/
- Directives reference (`server:defer` added in astro@5.0.0): https://docs.astro.build/en/reference/directives-reference/
- API reference: https://docs.astro.build/en/reference/api-reference/

## Modes

- Default `output` is `'static'`. The whole site is prerendered to `dist/`.
- On demand needs an adapter. This repo uses `@astrojs/cloudflare`.
- Per route: `export const prerender = false;` renders that page or endpoint on demand while the rest stays static. `export const prerender = true;` prerenders one route when `output` is `'server'`. Version of the `prerender` export: **sin confirmar** in the pages checked.
- `output: 'server'` makes every route on demand by default. The docs say it "does not bring any additional functionality. It only switches the default rendering behavior."

Choosing (recommendation, not a doc rule):

- Prerender any page whose output does not depend on the request. It is served as static assets.
- Use `prerender = false` only when the response depends on the request: cookies, session, auth, per-user data.
- Use a server island for one small personal part inside an otherwise static page.

## Server islands

- Syntax: `<Avatar server:defer />`. Fallback goes in a named slot: `<GenericAvatar slot="fallback" />`.
- Needs an adapter. Added in astro@5.0.0.
- At build time each `server:defer` component becomes its own route. It is removed from the page and replaced by a script plus the fallback. The browser requests each island from its own endpoint, so a slow island does not block the others.
- Props must be serializable. Functions cannot be passed, and neither can circular objects. Supported types: see `03-client-islands.md`.
- Props travel encrypted in the query string of a `GET`, so `Cache-Control` applies. When the URL goes over 2048 bytes Astro switches to `POST`, and browsers do not cache `POST`. Keep props to IDs and short values.
- `Astro.url` and `Astro.request.url` inside an island return the island route URL (for example `/_server-islands/Avatar`), not the page URL. Prerendered pages also have no query. To read page data, use the `Referer` header.
- Astro generates a new encryption key on each build. For rolling deploys, multiple regions, or CDNs caching pages that contain islands, run `astro create-key` and set the output as `ASTRO_KEY` in the build environment.
- `serverIslands.routePrefix`: added in 7.5.0, see `01-changes-7.0-7.5.md`.
- Prefetch of links inside `server:defer` islands was fixed in 7.0.5.

## Streaming

- Since 7.0.0, queued rendering is the default. Astro renders and flushes components as it reaches them.
- Custom `500.astro` pages stream correctly when streaming is off. Fixed in 7.5.0.
- `Astro.slots.render()` script hoisting fixed in 7.0.6.

## Astro globals on pages

- `Astro.url`: added in astro@1.0.0. May be partially decoded since v6.
- `Astro.request`: standard `Request`.
- `Astro.response`: `status`, `statusText`, `headers`. Changes work only at page level, not inside components, because headers go out before component code runs.
- `Astro.cookies`: added in astro@1.4.0. `consume()` added in astro@6.3.0.
- `Astro.locals`: added in astro@2.4.0. See `04-data-cache.md`.
- `Astro.cache`: added in astro@7.0.0. See `04-data-cache.md`.
- `Astro.session`: added in astro@5.7.0. `undefined` when there is no storage, sessions are disabled, or the route is prerendered.
- `Astro.slots`: exists. `Astro.slots.render()` appears in the 7.0.6 CHANGELOG. Full signature and `has()`: **sin confirmar** in the API reference page checked.

## In this repo

- `src/pages/api/[...ruta].ts` sets `prerender = false`. That is the expected case: it proxies to the backend per request.
- `src/pages/briefcase.astro` sets `prerender = false`. Whether that page needs the request is a question for the repo, not a docs rule. See `06-performance.md`.
