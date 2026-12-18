# Client islands: directives, hydration, props, slots

Checked 2026-12-18.

Sources:

- Directives reference: https://docs.astro.build/en/reference/directives-reference/
- Framework components (props, slots, limits): https://docs.astro.build/en/guides/framework-components/
- Client-side scripts (warnings, where props are stored): https://docs.astro.build/en/guides/client-side-scripts/

## Directives

Without a directive a framework component renders as HTML with no JavaScript.

- `client:load`: hydrates immediately. High priority.
- `client:idle`: hydrates after the first load, when `requestIdleCallback` fires. Option `{ timeout: 500 }` (ms), added in astro@4.15.0.
- `client:visible`: hydrates when the component enters the viewport (IntersectionObserver). Option `{ rootMargin: "200px" }`, added in astro@4.1.0.
- `client:media="(max-width: 50em)"`: hydrates when the media query matches.
- `client:only="svelte"`: skips server rendering and renders only on the client, loading immediately. The framework name is required: `svelte`, `react`, `preact`, `vue`, `solid-js`. Fallback goes in `slot="fallback"`.
- Custom directives can come from integrations (astro@2.6.0+).

Example: `<Counter client:visible startingCount={1} />`

Limits, from the directives reference and the framework components page:

- Directives work only on framework components imported directly in an `.astro` file.
- Not on dynamic tags, and not on components passed through a prop.
- Not on Astro components. Applying a `client:*` directive to one is an error. Use a `<script>` for client behavior.
- Only `.astro` files can mix frameworks. A single `.svelte` or `.jsx` file cannot.
- Importing Astro components inside framework components is not allowed.

## Props and data

- Props land in the `props` attribute of the `<astro-island>` element in the HTML. So large props make the HTML larger.
- Serializable types: plain objects, numbers, strings, arrays, `Map`, `Set`, `RegExp`, `Date`, `BigInt`, `URL`, `Uint8Array`, `Uint16Array`, `Uint32Array`, `Infinity`.
- Functions are not supported. The docs say "passing functions to hydrated components is not supported." Non-serializable values work only during server rendering and cannot make a hydrated component interactive.
- Getting server data into an island without an extra request: pass it as serializable props from the `.astro` page. It travels in the HTML.
- Getting data at runtime: the island fetches it itself. In this repo, islands call only the site's own `/api/*`.
- Warning from the client-side scripts page: framework-rendered elements may not exist yet when a plain `<script>` runs. Use a custom element for that case.

## Children and slots

- Default children: React, Preact and Solid receive a `children` prop. Svelte and Vue render `<slot />`.
- Named slots: in the `.astro` file, `<h2 slot="title">`. In React, Preact and Solid each named slot becomes a top-level prop, and kebab-case becomes camelCase (`social-links` → `socialLinks`). Svelte and Vue keep the name: `<slot name="social-links" />`.
- Render props and functions from Astro do not work. The docs recommend named slots instead.

## Snippets from Astro

- Svelte snippets are functions. Functions cannot be passed to a hydrated island, so an Astro page cannot hand a Svelte snippet to an island. The Astro docs do not mention snippets. Treat as **sin confirmar** and do not rely on it.
- For content from Astro, use named slots. See `07-svelte-5.md`.

## Island CSS and CSP

- 7.5.0: styles of modules loaded with `import()` inside an island are added to the page HTML. Before, they loaded only when the import ran.
- 7.5.2: with `security.csp` on, the hash of an inline hydration script is added to `script-src` automatically. Not configured in this repo.

## In this repo

- Four pages use `client:only="svelte"`: `cadena-de-mando/personas.astro`, `personaje.astro`, `ejercitos.astro`, `escuadras.astro`. Those components are client-only by design. The trade-off is covered in `06-performance.md`.
- `briefcase.astro` uses `client:visible` on `ConfirmButton`.
