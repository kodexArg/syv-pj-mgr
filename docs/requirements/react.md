# React 19.3.1 + @astrojs/react 7.1.9

Available only to integrate existing React-ecosystem components as Astro islands. No new React by choice.

## Version check

- All npm `latest` on 2026-12-02: `react` 19.3.1, `react-dom` 19.3.1, `@types/react` 19.3.3, `@types/react-dom` 19.3.0, `@astrojs/react` 7.1.9.
- `react-dom` peers `react ^19.3.1`; `@types/react-dom` peers `@types/react ^19.3.0`. Consistent.
- `@astrojs/react` engines: `node >=22.23.4`. Optional peer `oxc-transform-react` is only for the integration's `compiler` option, unused here.
- The 2025-12 React Server Components advisories do not apply: no RSC in Astro islands, and 19.3.1 is past the affected range.

## Essentials for this project

### tsconfig

```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": { "jsx": "react-jsx", "jsxImportSource": "react" }
}
```

React is the only JSX framework (Svelte is not JSX), so the integration needs no `include`/`exclude`.

### Using a React component

```astro
---
import Widget from '../components/Widget.tsx';
---

<Widget client:visible items={items} />
```

- Without `client:*`: static HTML, no JavaScript.
- Prefer `client:visible` or `client:idle`; `client:load` only for above-the-fold interactivity.
- `client:only="react"` skips server rendering.

### Props and children across the island

- Props are serialized: plain JSON-like values only. No functions; define handlers inside the React component.
- Children from `.astro` arrive as a static HTML string by default. `react({ experimentalReactChildren: true })` passes them as React nodes, at a runtime cost.
- Keep React islands leaf-level; pass content as props.

### Component shape

```tsx
interface Props {
  items: string[];
}

export default function Widget({ items }: Props) {
  return <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}
```

## What's new

### 19.3 (2026-09-09)

- `<ViewTransition />` and `addTransitionType`.
- Refs on `<Fragment />`.
- `browser()` in `react-dom`: errors during server render, resolves in the browser.
- Transitions render independently.
- Form events: `submitter`, `onReset`.

### 19.2 (2025-10-01)

- `<Activity mode="visible" | "hidden">`: keeps state, unmounts effects while hidden.
- `useEffectEvent`: non-reactive logic out of effect dependencies; never list it as a dependency.
- `useId` prefix changed to `_r_`.
- `eslint-plugin-react-hooks` v6: `recommended` is flat config.

### 19.1 (2025-03-28)

- Owner Stacks (`captureOwnerStack`, dev only).
- Suspense works in more places, including hydration.
- `React.act` removed from production builds.

## Old patterns to avoid

- `forwardRef` → `ref` is a regular prop.
- `defaultProps` on function components → default parameters.
- `propTypes` → TypeScript `interface Props`.
- `ReactDOM.render` / `hydrate` → `createRoot` / `hydrateRoot` (Astro handles this).
- String refs → `useRef` or callback refs.
- `<Context.Provider value>` → `<Context value>`.
- Fetching static data in `useEffect` → fetch in the `.astro` frontmatter and pass as props.

## Sources

- https://docs.astro.build/en/guides/integrations-guide/react/
- https://react.dev/blog/2024/12/05/react-19
- https://react.dev/blog/2024/04/25/react-19-upgrade-guide
- https://react.dev/blog/2025/10/01/react-19-2
- https://react.dev/blog
- https://raw.githubusercontent.com/facebook/react/main/CHANGELOG.md
