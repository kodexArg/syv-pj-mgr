# Svelte 5 in Astro

Checked 2026-12-18.

Sources:

- Svelte integration: https://docs.astro.build/en/guides/integrations-guide/svelte/ (page is for v9.1.7)
- Framework components: https://docs.astro.build/en/guides/framework-components/
- Svelte snippets: https://svelte.dev/docs/svelte/snippet
- Svelte module files: https://svelte.dev/docs/svelte/svelte-js-files

## Versions

- `@astrojs/svelte` 9.1.6: the repo pin. Published 2026-11-13.
- `@astrojs/svelte` 9.1.7: npm latest, published 2026-12-10.
- Peers (both): `astro ^7.0.0`, `svelte ^5.43.6`, `typescript ^5.3.3 || ^6.0.0`. Engines: `node >=22.23.4`.
- `svelte` 5.60.0 is pinned in `package.json`.
- For Svelte 3 or 4, the docs say install `@astrojs/svelte@5`.

## Integration

- `integrations: [svelte()]` in `astro.config.mjs`. Nothing else is needed for basic use.
- `svelte.config.js` with `preprocess: vitePreprocess()` from `'@astrojs/svelte'` is needed only for SCSS or Stylus. Preprocessor setup added in 2.0.0.
- Options can go in either file. If both set the same option, `astro.config.mjs` wins.

## Islands

- The island directive goes on a Svelte component imported in an `.astro` file: `<SquadBench client:only="svelte" />`. `client:only` requires the framework name.
- Props must be serializable. Functions are not passed to hydrated components (see `03-client-islands.md`).
- Default children arrive as `<slot />` in Svelte.

## Runes

- In `.svelte` files: `$props()`, `$state`, `$derived`. The repo uses `$props()` and `$state` in its components.
- In `.svelte.js` and `.svelte.ts` modules: the Svelte docs say "you can use runes" there. You cannot export reassigned state. Which runes are allowed in module files, and whether the `.svelte.` infix is mandatory: **sin confirmar** in the page checked.

## Snippets

- Declare: `{#snippet name(params)} ... {/snippet}`. Render: `{@render name(args)}`.
- Pass explicitly as a prop, or declare inside the component's tags, where it becomes an implicit prop.
- Content inside a component's tags, not declared as a snippet, becomes the `children` snippet. You cannot combine a `children` prop with content inside the tags.
- Optional: `{@render children?.()}`. Type: `import type { Snippet } from 'svelte'`.
- Exporting top-level snippets from `<script module>` requires Svelte 5.5.0 or newer.
- Snippets passed from Astro: an Astro page cannot pass a Svelte snippet to an island, because snippets are functions and functions are not serializable. The Astro docs do not mention snippets, so treat that as **sin confirmar** in Astro and do not rely on it.
- Passing snippets from outside Svelte: **sin confirmar**. The Svelte docs mention only `createRawSnippet` for advanced cases.

## Limits when passing content from Astro

- Use named slots. Astro `slot="name"` maps to Svelte `<slot name="...">`.
- Render props from Astro do not work. The framework components docs say to use named slots.
- Mixing frameworks inside a single component file is not allowed. Only `.astro` can combine them.
