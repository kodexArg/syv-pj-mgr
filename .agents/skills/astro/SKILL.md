---
name: astro
description: "Context skill: Astro 7.5 for syv-pj-mgr: rendering, islands, cache, Cloudflare adapter, Svelte 5, performance, upgrades. Use for \"astro\", \"islas\", \"server islands\". Not Tailwind or UI design."
metadata: {tipo: ctx}
---

# Astro 7.5 for syv-pj-mgr

## What it covers

Astro as this repo uses it: rendering modes, server islands, client islands, data and route caching, the Cloudflare adapter, Svelte 5 inside islands, performance, and the upgrade from 7.4.14 to 7.5.2. Checked 2026-12-18 against official docs, the withastro/astro CHANGELOGs and npm metadata.

Pins at that date:

- `astro`: repo 7.4.14. npm latest 7.5.2 (published 2026-12-15).
- `@astrojs/cloudflare`: repo 14.4.10. npm latest 15.0.0 (2026-12-11), which needs `astro ^7.5.0`.
- `@astrojs/svelte`: repo 9.1.6. npm latest 9.1.7 (2026-12-10).

## With what

Topic files in `references/`, one per topic:

- `01-changes-7.0-7.5.md`: what changed, breaking changes, deprecations.
- `02-rendering.md`: static vs on demand, server islands, streaming, Astro globals.
- `03-client-islands.md`: client directives, hydration, props, slots.
- `04-data-cache.md`: frontmatter data, `Astro.locals`, route cache, sessions, Actions, `astro:env`.
- `05-cloudflare-adapter.md`: versions 14 and 15, bindings, assets, images, workerd dev.
- `06-performance.md`: prefetch, ClientRouter, fonts, images, measuring.
- `07-svelte-5.md`: integration, runes, snippets, limits from Astro.
- `08-upgrade-7.4.14-to-7.5.2.md`: steps and risks.

Sources: docs.astro.build, the CHANGELOGs in `withastro/astro` (`packages/astro`, `packages/integrations/cloudflare`, `packages/integrations/svelte`), and the repo pins in `docs/REQUIREMENTS.md` and `docs/requirements/astro.md`.

## Limits

- Official sources only. Every API note carries the version it appeared in, or **sin confirmar** when the checked page did not say.
- Never invent an API name, option or version. If a page does not show it, write **sin confirmar** and name the page checked.
- Read only. Do not install, commit, branch or edit anything outside `.agents/skills/astro/`.
- Repo rules win: Svelte only for client interactivity, islands call only the site's own `/api/*`, reusable components, `pnpm` only, read `docs/requirements/` before adding a library.
- Do not mix `@astrojs/cloudflare` 15.x with `astro` 7.4.x. 15.0.0 requires `astro ^7.5.0`.

## Steps

1. Pick the topic from the list above and open its reference file.
2. Compare the version noted in that file with the pin in `package.json`.
3. For an exact name or option, check the linked official page. If it is not there, mark **sin confirmar**.
4. After any change in this repo, run `pnpm build` before committing.

## When to stop

- Stop when the answer names the official page and the version the API appeared in, or marks the gap **sin confirmar** with the page checked.
- Stop after one or two official pages per question. Do not crawl the whole documentation.
