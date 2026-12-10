# Tailwind CSS 4.3.5

## Version check

- `tailwindcss` and `@tailwindcss/vite` npm `latest`: 4.3.5 (2026-11-06). Pin is current.
- `@tailwindcss/vite` peers `vite ^5.2.0 || ^6 || ^7 || ^8`; Astro 7 ships Vite 8.4.0, single copy.
- Browser floor: Safari 16.4+, Chrome 111+, Firefox 128+.

## Essentials for this project

### Setup

```js
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  vite: { plugins: [tailwindcss()] },
});
```

```css
@import "tailwindcss";
```

`src/styles/global.css` is imported once from the base layout. No `tailwind.config.js`, no PostCSS config.

### CSS-first configuration

```css
@import "tailwindcss";

@theme {
  --font-display: "Satoshi", sans-serif;
  --color-brand-500: oklch(0.65 0.2 250);
  --breakpoint-3xl: 120rem;
}

@utility tab-4 {
  tab-size: 4;
}

```

- `@theme`: design tokens; each namespace (`--color-*`, `--font-*`, `--breakpoint-*`, `--ease-*`) generates utilities.
- `@utility`: custom utility, works with variants.
- `@variant`: apply a variant inside CSS. Since 4.3 it accepts stacked (`hover:focus`) and compound (`hover, focus`) forms.
- `@custom-variant`: define a variant.
- `@source`: extra paths for class detection. `@source inline("…")` safelists.
- `@plugin "@tailwindcss/typography";`: load a JS plugin.
- In JS, read tokens with `getComputedStyle(document.documentElement).getPropertyValue("--color-brand-500")`.

### Component `<style>` blocks

`@apply` or `@variant` inside a component `<style>` needs a reference to the main stylesheet:

```css
@reference "../styles/global.css";
```

This template writes classes in markup, so it rarely applies.

### Class detection

Tailwind scans source as plain text. Class names must appear whole.

```ts
const tones = {
  info: 'bg-blue-600 hover:bg-blue-500',
  danger: 'bg-red-600 hover:bg-red-500',
};
```

Never build classes by concatenation (`` `bg-${tone}-600` ``).

### Dark mode

This project is dark-only: tokens are declared once in `@theme`, with no `dark:` variants and no `@custom-variant dark`.

Generic reference: default `dark:` follows `prefers-color-scheme`; a class or data-attribute toggle redefines `dark` with `@custom-variant`.

## What's new

### 4.3 (2026-05-08)

- `@container-size` and `@container-size/{name}`: container units (`cqb`, `cqh`).
- `scrollbar-{auto,thin,none}`, `scrollbar-thumb-*`, `scrollbar-track-*`, `scrollbar-gutter-*`.
- `zoom-*`, `tab-*`.
- Stacked and compound `@variant`.
- `--default(…)` inside `--value()`/`--modifier()` in functional `@utility`.

### 4.2 (2026-02-18)

- Palettes `mauve`, `olive`, `mist`, `taupe`.
- Logical utilities: `pbs-*`, `pbe-*`, `mbs-*`, `mbe-*`, `border-bs-*`, `inline-*`, `block-*`, `inset-s-*`, `inset-e-*`, …
- `start-*`/`end-*` deprecated in favor of `inset-s-*`/`inset-e-*`.
- `font-features-*`.

### 4.1 (2025-04-01)

- `text-shadow-*`, `mask-*`, `wrap-anywhere`, `wrap-break-word`, colored `drop-shadow-*`.
- Variants: `noscript`, `pointer-*`, `any-pointer-*`, `user-valid`, `user-invalid`, `details-content`, `inverted-colors`.
- `@source inline()`, `@source not`.
- `node_modules` ignored by default.

## Old patterns to avoid

- `tailwind.config.js` as primary config → `@theme`.
- `@tailwind base/components/utilities` → `@import "tailwindcss"`.
- `@astrojs/tailwind` → `@tailwindcss/vite`.
- `safelist`, `corePlugins`, `separator` → `@source inline()`.
- `theme(screens.xl)` → `theme(--breakpoint-xl)` or `var(--breakpoint-xl)`.
- `bg-opacity-*` and other `*-opacity-*` → `bg-black/50`.
- `flex-shrink-*`, `flex-grow-*` → `shrink-*`, `grow-*`.
- `overflow-ellipsis` → `text-ellipsis`.
- Renamed scale: `shadow-sm`→`shadow-xs`, `shadow`→`shadow-sm`, `rounded-sm`→`rounded-xs`, `rounded`→`rounded-sm`, `blur-sm`→`blur-xs`, `outline-none`→`outline-hidden`, `ring`→`ring-3`.
- `border-*`/`divide-*` default to `currentColor`, not `gray-200`: set the color explicitly.

## Sources

- https://tailwindcss.com/docs/installation/framework-guides/astro
- https://tailwindcss.com/docs/functions-and-directives
- https://tailwindcss.com/docs/detecting-classes-in-source-files
- https://tailwindcss.com/docs/dark-mode
- https://tailwindcss.com/docs/upgrade-guide
- https://tailwindcss.com/blog/tailwindcss-v4-3
- https://raw.githubusercontent.com/tailwindlabs/tailwindcss/main/CHANGELOG.md
