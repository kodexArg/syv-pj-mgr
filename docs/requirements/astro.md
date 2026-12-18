# Astro 7.5.2

## Version check

- npm `latest`: 7.5.2, published 2026-12-15. Pin is current. `@astrojs/cloudflare` 15.0.0 exists but needs a separate change (new `cloudflare.config.ts` and `cf` deploy), so the adapter stays on 14.4.11.
- `engines`: `node >=22.23.4`, `pnpm >=7.1.0`.
- 7.5.x notes: no breaking changes; island styles from `import()` land in the HTML (7.5.0), prefetch `TypeError` fix (7.5.2), CSP hashes for islands only with `security.csp` (7.5.2). Full notes in `.agents/skills/astro/references/08-upgrade-7.4.14-to-7.5.2.md`.
- 7.4.14 notes: image `domains`/`remotePatterns` without `protocol` allow only `http`/`https` (data URIs need `protocol: 'data'`); HTML escaping of non-string template values; `astro add cloudflare` offers `.wrangler/` in `.gitignore`.

## Essentials for this project

### Components with typed Props

```astro
---
interface Props {
  title: string;
  href?: string;
}

const { title, href = '#' } = Astro.props;
---

<a href={href} class="text-lg font-semibold">{title}</a>
```

- No props: `type Props = Record<string, never>`.
- `astro/types` exports `HTMLAttributes`, `ComponentProps`, `Polymorphic` for typing wrappers.

### Layouts and slots

```astro
---
import '../styles/global.css';

interface Props {
  title: string;
}

const { title } = Astro.props;
---

<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>{title}</title>
  </head>
  <body>
    <slot />
  </body>
</html>
```

- Named slots: `<slot name="aside" />` in the layout, `<div slot="aside">` in the caller.
- Fallback content goes inside `<slot>…</slot>`.

### Routing

- File-based: `src/pages/about.astro` → `/about`.
- `src/pages/404.astro` → `404.html`, served by Cloudflare through `not_found_handling: "404-page"`.
- Output is static by default; `astro build` writes `dist/`.
- `src/fetch.ts` is reserved in Astro 7 (advanced routing). Do not create it unless that is the intent.

### Styling

- Global CSS imported once from the layout: `import '../styles/global.css'`.
- `<style>` in `.astro` is scoped (`data-astro-cid-*`); it does not reach child components. `<style is:global>` or `:global()` only on purpose.

### Framework components (islands)

- No `client:*` directive: rendered to HTML, zero JavaScript.
- `client:load`: hydrate on load.
- `client:idle`: hydrate when idle; accepts `{ timeout: 500 }`.
- `client:visible`: hydrate on viewport entry; accepts `{ rootMargin: "200px" }`.
- `client:media="(max-width: 50em)"`: hydrate when the query matches.
- `client:only="svelte"` / `client:only="react"`: client-only render; framework name required.
- Directives work only on components imported directly in an `.astro` file, not on dynamic tags.
- Props are serialized into HTML: pass plain data, never functions.

### Images

```astro
---
import { Image, Picture } from 'astro:assets';
import hero from '../assets/hero.png';
---

<Image src={hero} alt="Descripción" />
<Picture src={hero} formats={['avif', 'webp']} alt="Descripción" />
```

- `alt` is required.
- Images in `src/` are optimized; images in `public/` are not.
- Remote images are processed only if allowed by `image.domains` or `image.remotePatterns`.

### Environment variables (`astro:env`)

```js
import { defineConfig, envField } from 'astro/config';

export default defineConfig({
  env: {
    schema: {
      PUBLIC_SITE_NAME: envField.string({ context: 'client', access: 'public', optional: true }),
      API_SECRET: envField.string({ context: 'server', access: 'secret' }),
    },
  },
});
```

```js
import { PUBLIC_SITE_NAME } from 'astro:env/client';
import { API_SECRET } from 'astro:env/server';
```

- `context: 'client'` with `access: 'secret'` is invalid.
- `astro.config.mjs` cannot import `astro:env`; use `process.env` or Vite `loadEnv()`.

### Dev server in background

- `pnpm astro dev --background`; manage with `astro dev status`, `astro dev logs`, `astro dev stop`.
- `--force` restarts an existing background server. `--background` with `--ignore-lock` is an error.
- Background mode turns on automatically when an AI agent is detected (Linux, macOS).

### Type checking

- `astro dev` and `astro build` do not type-check. `astro check` does (needs `@astrojs/check`).

## What's new

### 7.4 (2026-10-15)

- `--timings` flag: build time breakdown.
- Separate build-time and runtime image services.
- `notFound()` handler for custom entrypoints.
- Experimental parallel prerendering and custom redirect pages.

### 7.3 (2026-09-03)

- `--ignore-lock` for `astro preview`.
- Runtime logger passed to custom image services and cache providers.
- `finalize()` helper for Cloudflare custom worker entrypoints.

### 7.2 (2026-08-06)

- Experimental incremental static builds.
- Opt-out for session support.
- Background mode for `astro preview`.

### 7.0 breaking changes (apply to this pin)

- Vite 8 is the dev server and bundler.
- `queuedRendering`, `rustCompiler`, `advancedRouting` are defaults; remove the experimental flags. `logger`, `cache`, `routeRules` are top-level.
- Rust compiler is strict: unclosed non-void tags fail the build; invalid nesting (`<div>` inside `<p>`) is no longer repaired.
- Sätteri is the default Markdown processor. remark/rehype plugins need `@astrojs/markdown-remark` and `markdown.processor: unified()`.
- `compressHTML` defaults to `'jsx'`: inline whitespace between elements may disappear; use `{" "}` where spacing matters.
- `@astrojs/db` removed.
- `astro:transitions` internals removed; use event names such as `'astro:before-preparation'`, `'astro:after-swap'`.

## Old patterns to avoid

- `experimental.*` flags that are now defaults.
- Relying on automatic HTML repair.
- `getContainerRenderer()` from an integration root; import from `@astrojs/<name>/container-renderer`.
- `@astrojs/tailwind` (Tailwind 4 uses `@tailwindcss/vite`).
- `@astrojs/cloudflare` for static output (only needed for on-demand rendering).
- `client:*` on dynamic tags or components passed through props.

## Sources

- https://docs.astro.build/en/guides/upgrade-to/v7/
- https://docs.astro.build/en/basics/layouts/
- https://docs.astro.build/en/reference/directives-reference/
- https://docs.astro.build/en/guides/images/
- https://docs.astro.build/en/guides/environment-variables/
- https://docs.astro.build/en/reference/cli-reference/
- https://docs.astro.build/en/guides/typescript/
- https://astro.build/blog/astro-740/ · https://astro.build/blog/astro-730/ · https://astro.build/blog/astro-720/
- https://github.com/withastro/astro/releases
