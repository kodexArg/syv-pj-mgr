# Data, locals, cache, sessions, Actions, env

Checked 2026-12-18.

Sources:

- Route caching: https://docs.astro.build/en/guides/caching/ (page marks it Added in astro@7.0.0)
- Sessions: https://docs.astro.build/en/guides/sessions/ (added in astro@5.7.0)
- Actions: https://docs.astro.build/en/guides/actions/ (added in astro@4.15.0; stable release not stated)
- Environment variables: https://docs.astro.build/en/guides/environment-variables/ (introduction version **sin confirmar**)
- API reference: https://docs.astro.build/en/reference/api-reference/

## Fetching data in frontmatter

- On on-demand routes the frontmatter runs per request, and the server islands guide says you can fetch data and read cookies "as you can in any on-demand rendered page."
- On prerendered pages the fetch runs at build time. **sin confirmar** in the pages checked; verify before relying on it.

## Astro.locals

- Added in astro@2.4.0. Middleware sets values on `context.locals`; `.astro` files read them through `Astro.locals`.
- On Cloudflare, `Astro.locals.runtime` was removed in 13.0.0. Use `import { env } from 'cloudflare:workers'` and `Astro.locals.cfContext`. See `05-cloudflare-adapter.md`.

## Route caching (`cache`)

Stable since 7.0.0. Before that it was `experimental.cache`.

- Config is top-level: `cache: { provider: memoryCache() }`, with `memoryCache` imported from `'astro/config'`.
- `routeRules` is also top-level. Patterns: static paths, dynamic `[param]` and rest `[...rest]`. No glob `*`.
- `Astro.cache.set({ maxAge, swr, tags })` in `.astro` pages. `context.cache` in endpoints and middleware. Also `etag` and `lastModified`.
- Several `set()` calls merge: scalars are last-write-wins, `lastModified` takes the latest, `tags` accumulate.
- `Astro.cache.set(false)` opts a request out, even when a route rule applies.
- `Astro.cache.invalidate({ tags })` or `invalidate({ path })`. Path is exact, no globs. Needs a provider.
- `cache.enabled` is true only when a provider is set and the site runs in production. In dev, `set()` and `invalidate()` are no-ops. Test caching with build plus preview.
- Adapter provider `cacheCloudflare()` from `'@astrojs/cloudflare/cache'`, added in `@astrojs/cloudflare@14.0.0`. It sets `Cloudflare-CDN-Cache-Control` and `Cache-Tag`, and turns on Workers Cache with defaults. Tag and path invalidation both work. Marked experimental in the docs.
- Changing the Workers Cache configuration (for example keeping the cache across deploys) is covered by the adapter guide; exact keys **sin confirmar** here.

## Sessions

- `Astro.session` (added in astro@5.7.0): `get(key)`, `set(key, value, { ttl })`, `regenerate()`, `destroy()`, `load(id)`.
- Config: `session: { driver: sessionDrivers.lruCache({ max: 800 }) }`, with `sessionDrivers` from `'astro/config'`. Driver config is fixed at build. For runtime values, point the driver `entrypoint` at a file.
- `session: false` opts out (added in astro@7.2.0). The session runtime and `unstorage` are then left out of the server bundle.
- Cloudflare: the adapter supplies a default driver on KV, binding name `SESSION` (override with `sessionKVBindingName`). The namespace is provisioned on deploy. KV writes can take up to 60 seconds to propagate. The adapter guide covers v15; the same default is **sin confirmar** for 14.x beyond what the guide notes.
- Typing: declare `App.SessionData` in `src/env.d.ts`.

## Actions

- `defineAction` comes from `'astro:actions'`. Zod comes from `'astro/zod'`, not `astro:schema`.
- Define them in a `server` object exported from `src/actions/index.ts`.
- Call from a client `<script>`: `import { actions } from 'astro:actions'`, then `actions.name({...})`.
- Call from `.astro` or an endpoint: `Astro.callAction(actions.name, input)`.
- From an HTML form: `<form method="POST" action={actions.name}>`. Form actions need `accept: 'form'`.
- Added in astro@4.15.0.

## astro:env

- Schema in config: `env: { schema: { NAME: envField.string({ context, access, optional, default }) } }`. `envField` comes from `'astro/config'`.
- `context`: `'client'` or `'server'`. `access`: `'public'` or `'secret'`.
- Client plus secret is not allowed.
- Imports: `'astro:env/client'` for public client values, `'astro:env/server'` for server values. Secret values import only from `astro:env/server`.
- `getSecret('NAME')` reads a secret dynamically.
- `validateSecrets: true` validates on startup instead of on first import.
- Not available in `astro.config.mjs` or in standalone scripts. Use `process.env` there.
- Introduction version: **sin confirmar**.
- On Cloudflare, runtime values also come from `import { env } from 'cloudflare:workers'`. The adapter guide says `astro:env` works with Cloudflare variables.
