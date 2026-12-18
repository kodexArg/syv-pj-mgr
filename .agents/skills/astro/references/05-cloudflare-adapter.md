# Cloudflare adapter (`@astrojs/cloudflare`)

Checked 2026-12-18.

Sources:

- Adapter guide (covers v15.0.0, with notes for 14.x): https://docs.astro.build/en/guides/integrations-guide/cloudflare/
- Adapter CHANGELOG: https://github.com/withastro/astro/blob/main/packages/integrations/cloudflare/CHANGELOG.md
- npm metadata for `@astrojs/cloudflare` (read only).

## Versions

- 14.4.10: the repo pin. Peers: `astro ^7.4.0`, `wrangler ^4.125.0`.
- 14.4.11: published 2026-12-10. Same peers.
- 15.0.0: published 2026-12-11, npm `latest`. Peer: `astro ^7.5.0`. `wrangler` is no longer a peer. Requires `astro` 7.5 first.
- Changes in 15.0.0 (major): Wrangler configuration moves to `cloudflare.config.ts`, which imports from `cf/config`. The `configPath` option is removed. `cf` replaces Wrangler for deploys. The guide's example uses `bindings.kv()` inside `worker.env`.

Migration to 15 is a separate decision; see `08-upgrade-7.4.14-to-7.5.2.md`.

## Configuration

- `adapter: cloudflare()` in `astro.config.mjs`.
- The repo keeps Worker settings in `wrangler.jsonc` (`name`, `compatibility_date`, `routes`, `services`, `observability`). On 15.x that moves to `cloudflare.config.ts`.
- Secrets: local values in `.dev.vars` at the project root. Deployed secrets are set with `npx cf deploy --secrets-file .secrets` (guide, v15).

## Bindings and runtime values

- `import { env } from 'cloudflare:workers'` gives variables and bindings. Replaces `Astro.locals.runtime.env` (removed in 13.0.0).
- `Astro.locals.cfContext`: the `ExecutionContext`, for `waitUntil()`. Replaces `Astro.locals.runtime` (13.0.0; the property is listed in the 13.6.0 changelog).
- `Astro.request.cf`: request metadata such as country.
- Service bindings: the repo declares `services: [{ binding: "BACKEND", service: "syv-pj-api" }]` in `wrangler.jsonc`. The Astro docs do not show how to call a service binding. Call pattern **sin confirmar** in the Astro docs. Read it through `env` from `cloudflare:workers` and check the Cloudflare Workers docs for `fetch()` on a binding.

## Assets and headers

- Files in `public/` named `_headers` and `_redirects` are copied to the output.
- Hashed Astro assets get long cache headers by default.
- Headers in `_headers` do not apply to responses the Worker generates.
- For dynamic redirects, use Astro's routing config instead of `_redirects`.

## Images

- `imageService` defaults to `'cloudflare-binding'` (default changed in 13.x).
- Other values: `'passthrough'`, `'cloudflare'`, `'compile'`, `'custom'`. Object form `{ build, runtime }` added in 14.2.0.
- The binding is named `IMAGES` by default. Change it with `imagesBindingName`.

## Sessions

Covered in `04-data-cache.md`. Short version: default KV driver on `SESSION`. `session: false` removes the KV binding and the runtime from the bundle.

## Route caching

Covered in `04-data-cache.md`. `cacheCloudflare()` from `'@astrojs/cloudflare/cache'`, since 14.0.0.

## Dev and preview run on workerd

- `astro dev` and `astro preview` run on Cloudflare's `workerd`, close to production. Switched in 13.x.
- Prerendering also uses `workerd` by default. Set `prerenderEnvironment: 'node'` if prerendered pages need Node APIs such as `node:fs`.
- For readable errors in dev, set `vite.build.minify = false`.
- Some CommonJS dependencies need pre-compilation through `optimizeDeps.include`.

## Custom entrypoints (guide, v15)

- Fetch API: `import { astro, FetchState } from 'astro/fetch'` and `import { cf, finalize } from '@astrojs/cloudflare/fetch'`. `finalize()` added in 14.3.0.
- Hono: `import { cf } from '@astrojs/cloudflare/hono'`, mount `pages()` last.
- Custom worker: `import { handle } from '@astrojs/cloudflare/handler'`.

## Notes

- The guide's v15 example contains two `compatibilityDate` lines. Keep one, dated no earlier than `2026-08-04`.
- The repo `compatibility_date` is `2026-12-01`.
