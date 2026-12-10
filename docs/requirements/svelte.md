# Svelte 5.60.0 + @astrojs/svelte 9.1.6

Used only for client-side interactive islands. Astro is the default.

## Version check

- `svelte` npm `latest`: 5.60.0, published 2026-12-02. Excluded from pnpm `minimumReleaseAge` in `pnpm-workspace.yaml` for that reason.
- `@astrojs/svelte` npm `latest`: 9.1.6. Peers: `astro ^7.0.0`, `svelte ^5.43.6`, `typescript ^5.3.3 || ^6.0.0`. All satisfied.

## Essentials for this project

### Runes

```svelte
<script lang="ts">
  interface Props {
    initial?: number;
    label: string;
  }

  let { initial = 0, label }: Props = $props();
  let count = $state(initial);
  let doubled = $derived(count * 2);

  $effect(() => {
    document.title = `${label}: ${count}`;
  });
</script>

<button onclick={() => count++}>{label}: {count} ({doubled})</button>
```

- `$state`, `$derived`, `$effect`, `$props`, `$bindable`, `$inspect`, `$host`. No import needed.
- `$bindable` marks a prop as two-way bindable: `let { value = $bindable(0) } = $props();`.
- Events are plain attributes: `onclick`, `oninput`, `onsubmit`.
- Rest props: `let { label, ...rest }: Props = $props();`.

### Snippets and children

```svelte
<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children?: Snippet } = $props();
</script>

<div>{@render children?.()}</div>
```

- `{#snippet name(args)}…{/snippet}` declares, `{@render name(args)}` renders.
- Content between component tags becomes the `children` snippet.
- Typed snippet props: `row: Snippet<[Item]>`.

### Attachments (since 5.29)

```svelte
<script lang="ts">
  import type { Attachment } from 'svelte/attachments';

  const focus: Attachment<HTMLInputElement> = (element) => {
    element.focus();
    return () => element.blur();
  };
</script>

<input {@attach focus} />
```

- Reactive, unlike actions. `fromAction` from `svelte/attachments` converts an existing action.

### svelte.config.js

```js
import { vitePreprocess } from '@astrojs/svelte';

export default {
  preprocess: vitePreprocess(),
};
```

Options in `astro.config.mjs` win over the same options in `svelte.config.js`.

## Astro integration

```astro
---
import Counter from '../components/Counter.svelte';
---

<Counter label="Clicks" initial={5} client:visible />
```

- Without a `client:*` directive the component renders to static HTML.
- Props cross the boundary serialized: strings, numbers, booleans, arrays, plain objects. No functions.
- Keep Svelte islands leaf-level; keep composition and markup in Astro.

## What's new

### 5.60.0 (2026-12-02)

- `bind:this` allowed in custom renderers.
- Unused async features are tree-shaken; async-only code is removed from apps without `experimental.async`.

### 5.59.0

- Custom renderer API.

### 5.58.0

- `snippetName` in dev `__svelte_meta` render entries (devtools).

None of these change how this template writes components. Async Svelte stays behind `experimental.async`; do not enable it in the template.

## Old patterns to avoid

- `export let name` → `let { name } = $props()`.
- `$: doubled = count * 2` → `let doubled = $derived(count * 2)`.
- `on:click={handler}` → `onclick={handler}`.
- `<slot />`, `$$slots` → `children` and snippets with `{@render}`.
- `createEventDispatcher` (deprecated) → callback props.
- `$$props`, `$$restProps` → rest destructuring of `$props()`.
- `use:action` for new code → `{@attach}`.
- Stores for state local to one island → `$state`.

## Sources

- https://svelte.dev/docs/svelte/what-are-runes
- https://svelte.dev/docs/svelte/$props
- https://svelte.dev/docs/svelte/snippet
- https://svelte.dev/docs/svelte/@attach
- https://svelte.dev/docs/svelte/legacy-on
- https://raw.githubusercontent.com/sveltejs/svelte/main/packages/svelte/CHANGELOG.md
- https://docs.astro.build/en/guides/integrations-guide/svelte/
