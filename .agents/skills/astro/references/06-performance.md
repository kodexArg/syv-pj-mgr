# Performance

Checked 2026-12-18.

Sources:

- Prefetch: https://docs.astro.build/en/guides/prefetch/
- View transitions / ClientRouter: https://docs.astro.build/en/guides/view-transitions/
- Fonts API: https://docs.astro.build/en/guides/fonts/
- Images: https://docs.astro.build/en/guides/images/
- Caching: https://docs.astro.build/en/guides/caching/
- CHANGELOG `astro`: https://github.com/withastro/astro/blob/main/packages/astro/CHANGELOG.md

## Measure first

- `astro build --timings` (added in 7.4.0) prints a time breakdown by integration, Markdown processing, image processing and syntax highlighting.
- Measure the built output: `pnpm build`, then compare sizes in `dist/` before and after.
- Test on `pnpm preview`. Dev disables route caching, and the adapter's dev server runs on workerd.
- Field or lab metrics tooling (Lighthouse, RUM) is not documented by Astro. **sin confirmar** as an Astro topic; name any tool and its version when you report numbers.
- Bundle splitting controls: **sin confirmar** in the pages checked. Vite 8 is the bundler since 7.0.0.

## Prefetch

- Opt-in in config: `prefetch: true`. Then `data-astro-prefetch` on each internal `<a>`.
- Strategies: `hover` (default), `tap`, `viewport`, `load`. On data saver or slow connections it falls back to `tap`.
- Config: `prefetch: { defaultStrategy: 'viewport', prefetchAll: true }`. `prefetchAll` covers links without the attribute. Opt one link out with `data-astro-prefetch="false"`.
- With `<ClientRouter />`, prefetching is on by default with `prefetchAll: true`.
- Added version of the prefetch feature itself: **sin confirmar**. The page gives astro@5.6.0 only for the `eagerness` option, which needs the experimental `clientPrerender` flag.

## ClientRouter (view transitions)

- Import: `import { ClientRouter } from 'astro:transitions'`. Place it in the `<head>` of a shared layout.
- `navigate()` from `'astro:transitions/client'`.
- `transition:name` must be unique per page. `transition:persist` added in astro@2.10.0. `transition:persist-props` added in astro@4.5.0.
- Built-in animations: `fade` (default), `initial`, `slide`, `none`.
- Lifecycle order on `document`: `astro:before-preparation`, `astro:after-preparation` (astro@3.6.0), `astro:before-swap`, `astro:after-swap`, `astro:page-load`. `astro:page-load` runs after every navigation, the usual place to re-attach scripts.
- `swapFunctions` added in astro@4.15.0.
- The old `ViewTransitions` name: the rename version is **sin confirmar**. The CHANGELOG checked has no entry for it.

## Fonts (`astro:assets`)

- Register in `astro.config`: `fonts: [{ provider: fontProviders.google(), name: 'Roboto', cssVariable: '--font-roboto' }]`, with `fontProviders` from `'astro/config'`.
- Providers listed: Adobe, Bunny, Fontshare, Fontsource, Google, Google Icons, npm, and local files (`fontProviders.local()` with `options.variants`).
- In the layout head: `import { Font } from 'astro:assets'` and `<Font cssVariable="--font-roboto" />`. Add `preload` only for fonts needed above the fold; the docs say preload sparingly.
- Tailwind 4: put the font in `@theme inline` in the CSS, not as a `font-family` rule.
- Optimized fallbacks: built from the last generic family in the fallback list (default `sans-serif`). Disable with `optimizedFallbacks: false`. The exact placement of that option is **sin confirmar** (the page mentions both `font.optimizedFallbacks` and the config reference).
- Fonts are copied to `_astro/fonts`. Added version of the Fonts API: **sin confirmar** in the page checked.

## Images (`astro:assets`)

- Import: `import { Image, Picture } from 'astro:assets'`. Pass the imported module as `src`.
- `alt` is required. Use `alt=""` for decorative images.
- Images in `src/` are processed, and width and height are read from the file. Images in `public/` are not processed. Remote images are processed only from `image.domains` or `image.remotePatterns`.
- `<Picture formats={['avif', 'webp']} />`: added in astro@3.3.0.
- Responsive `layout` prop and `image.responsiveStyles`: added in astro@5.10.0. The docs suggest leaving `responsiveStyles` off with Tailwind 4, because Astro's styles win over Tailwind's cascade layers.
- Default service is Sharp. `passthroughImageService()` from `'astro/config'` disables processing.
- Processed images are cached in `node_modules/.astro`. Change with `cacheDir`.
- Remote revalidation with `Last-Modified` or `ETag`: added in astro@5.1.0.
- On Cloudflare the default service is `cloudflare-binding`. See `05-cloudflare-adapter.md`.

## Bundle and CSS

- Lightning CSS minifies production CSS since 7.0.0. Set `vite.build.cssTarget` for older browsers.
- Island styles from `import()` are inlined into the HTML since 7.5.0.
- Props are in the HTML. Large props raise HTML size and so raise first paint.

## Rendering choices that affect speed

- Prerendered pages are static assets. They are the fastest path.
- Each `prerender = false` route is a Worker invocation per request.
- Each `client:only` island ships no server HTML, so the first paint waits for JavaScript.
- Each `server:defer` island is a separate request. Its props travel in the URL, so keep them small.
