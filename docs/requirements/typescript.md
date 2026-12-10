# TypeScript 6.0.3

## Version check

- npm `latest` is 7.0.2; this template pins 6.0.3 on purpose.
- Peer ranges stop at 6.x: `@astrojs/svelte` `^5.3.3 || ^6.0.0`, `@astrojs/check` `^5.0.0 || ^6.0.0`, `svelte-check` `^5.0.0 || ^6.0.0`.
- TypeScript 7.0 ships without a programmatic API (planned for 7.1). The 7.0 announcement states Astro, Svelte, Vue and MDX tooling cannot use it yet for language features.
- Move to 7.x when `@astrojs/check`, `svelte-check`, `@astrojs/svelte` and `@astrojs/language-server` accept `^7`.

## Essentials for this project

- `tsconfig.json` extends `astro/tsconfigs/strict` (presets: `base`, `strict`, `strictest`).
- `jsx: "react-jsx"`, `jsxImportSource: "react"` for React islands.
- `tsc` ignores `.astro` files. `astro check` type-checks `.astro` and `.ts`; `astro dev` and `astro build` do not.
- Props: `interface Props` in the frontmatter, read from `Astro.props`. No props: `Record<string, never>`.
- Use `import type` for type-only imports: Vite transpiles each file in isolation.
- `satisfies` checks a value against a type without widening it; use it for config and lookup objects.

## What's new

### 7.0

- Native compiler written in Go: 8–12× faster full builds; parallel parse, check and emit.
- Defaults: `strict: true`, `module: esnext`, `noUncheckedSideEffectImports: true`, `types: []`, `rootDir: ./`.
- No programmatic API until 7.1; `@typescript/typescript6` provides the 6.0 API side by side.
- New LSP-based language server.

### 6.0

- Last release on the JavaScript codebase; bridge to 7.0.
- Defaults: `strict: true`, `module: esnext`, `target: es2025`, `types: []`, `noUncheckedSideEffectImports: true`.
- Deprecations can be silenced with `"ignoreDeprecations": "6.0"`; they are removed in 7.0.
- `--stableTypeOrdering` matches 7.0 ordering.

### 5.9

- `import defer` (namespace imports, `module: preserve` or `esnext`).
- Stable `--module node20`.
- Smaller `tsc --init` output.

## Deprecated options to avoid

- `target: es5`, `downlevelIteration`.
- `moduleResolution: node` / `node10` / `classic` → `bundler`.
- `module: amd | umd | systemjs | none`.
- `baseUrl` → prefixes directly in `paths`.
- `esModuleInterop: false`, `allowSyntheticDefaultImports: false`, `alwaysStrict: false`.
- `outFile`.
- `module` keyword for namespaces → `namespace`.
- Import `asserts` → `with`.
- `importsNotUsedAsValues`, `preserveValueImports` → `verbatimModuleSyntax`.

## Sources

- https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/
- https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/
- https://devblogs.microsoft.com/typescript/announcing-typescript-5-9/
- https://docs.astro.build/en/guides/typescript/
- https://www.typescriptlang.org/tsconfig/verbatimModuleSyntax.html
