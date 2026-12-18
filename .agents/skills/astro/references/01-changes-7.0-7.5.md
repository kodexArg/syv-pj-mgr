# Changes 7.0 → 7.5

Checked 2026-12-18.

Sources:

- Upgrade guide v6 → v7: https://docs.astro.build/en/guides/upgrade-to/v7/ (there is no separate 7.5 guide)
- CHANGELOG, `astro` package: https://github.com/withastro/astro/blob/main/packages/astro/CHANGELOG.md
- Release notes 7.5.0: https://github.com/withastro/astro/releases/tag/astro%407.5.0

## 7.4.14 → 7.5.2: no breaking changes

The 7.5.0 section is Minor plus patches. The 7.5.1 and 7.5.2 sections are patches only. None of them list a breaking change or a removal.

## New in 7.5.0

- `serverIslands.routePrefix`: sets the URL prefix for server island requests. Default `/_server-islands/`. Must begin and end with `/`. A `base` is prepended. (#18550)
- Relocatable server build output: server code no longer holds absolute build paths. Keep `node_modules/` next to `dist/` when deploying. `file` properties such as `AstroInstance.file` still hold absolute paths. (#18323)
- Experimental `experimental.collectionMetadata`: `getCollectionsMetadata()` from `astro:content`, plus `descriptors`. Not enabled in this repo. (#18633)
- Experimental `experimental.collectionStorageDrivers`: `storage` option on `defineCollection()`. Not enabled in this repo. (#18632)

## Patches in 7.5.x that matter here

- 7.5.0: Astro compiler 0.6.0 fixes a `SIGILL` crash on x64 Linux CPUs without AVX2 or BMI2. (#18973)
- 7.5.0: styles of modules loaded with `import()` inside an island are added to the page HTML. (#18769)
- 7.5.0: `<ClientRouter />` no longer writes browser history on every scroll. (#18772)
- 7.5.0: `security.csp` now includes `style-src` hashes for content collection styles. (#18984)
- 7.5.0: font fallback metrics come from the Latin normal file nearest weight 400. (#18737)
- 7.5.1: `astro add @astrojs/cloudflare@beta` installs `cf` and scaffolds `cloudflare.config.ts`. (#18206)
- 7.5.2: islands from renderers with an inline hydration script (for example `@astrojs/solid-js`) get their hash added to `script-src` automatically when `security.csp` is on. (#19070)
- 7.5.2: prefetch no longer throws a `TypeError` when `navigator.connection` is `null`. (#19014)
- 7.5.2: `memoryCache()` runs one background revalidation per stale entry at a time. (#19071)

## Changed or removed since 7.0.0

From the v7 upgrade guide and the 7.0.0 CHANGELOG section:

- Vite 8 is the dev server and bundler.
- Flags promoted, remove them from config: `logger`, `queuedRendering`, `rustCompiler`, `advancedRouting`, `cache`. Queued rendering is the default and streams: components are rendered and flushed as they are reached.
- `experimental.cache` and `experimental.routeRules` are gone. They are top-level `cache` and `routeRules` now (route caching, stable in 7.0.0).
- The Rust compiler is the default. It errors on unclosed tags and no longer repairs invalid nesting such as `<div>` inside `<p>`.
- Sätteri is the default Markdown processor. `@astrojs/markdown-remark` is not installed by default. To keep remark or rehype plugins, install it and set `unified()` as the processor.
- `compressHTML` defaults to `'jsx'` (was `true`). Whitespace between inline elements can disappear. Add `{" "}` where spacing matters, or set `compressHTML: true`.
- `getContainerRenderer()` imported from an integration root is deprecated. Import it from the `container-renderer` entrypoint.
- `@astrojs/db` is removed.
- `astro:transitions` internals are removed: the `TRANSITION_*` constants, `isTransitionBeforePreparationEvent()`, `isTransitionBeforeSwapEvent()`, `createAnimationScope()`. Use the event names, such as `astro:after-swap`.
- `src/fetch.ts` is reserved for advanced routing. Rename the file, or set `fetchFile`.
- Production CSS minification uses Lightning CSS, which can drop prefixes. Set `vite.build.cssTarget` to the browsers you support.

## Version markers from the CHANGELOG

- 7.0.5: fixes prefetch for links inside `server:defer` islands. (#17255)
- 7.0.6: fixes script hoisting for components rendered through `Astro.slots.render()`. (#17260)
- 7.2.0: `session: false` opt-out for sessions. (#16871)
- 7.4.0: `astro build --timings` prints a build time breakdown. (#17894)
- 7.4.14: fixes optimized font fallbacks for bold and italic text. (#18801)

## In this repo

- The config has no `experimental.*` flags, no `fetchFile`, no `session` and no `cache`. None of the 7.0 removals apply.
- `astro.config.mjs` uses `adapter: cloudflare()`, `svelte()`, `react()` and Tailwind through the Vite plugin.
