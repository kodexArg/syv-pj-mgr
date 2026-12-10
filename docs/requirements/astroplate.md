# Astroplate 6.2.1

Base template of reference for this project. Cotton does not install Astroplate: it is a source of patterns and components that are ported into this repo following [ARCHITECTURE.md](../ARCHITECTURE.md).

## Version check

- Repository: https://github.com/zeon-studio/astroplate
- Pinned snapshot: `package.json` version 6.2.1, commit `501646d` (2026-07-28, "chore: upgrade dependencies and clean up astro.config.mjs imports"). Last push 2026-08-16.
- License: MIT, "Copyright (c) 2023 - Present, Zeon Studio".
- Adoption: 1,229 stars and 8 open issues on 2026-12-02. One matters for Linux and Windows parity: search result URLs return 404 on Windows because of case sensitivity (opened 2025-03-16, still open).
- Its stack against ours:

| | Astroplate | Cotton |
|---|---|---|
| Astro | 7.1.4 | 7.4.14 |
| React / `@astrojs/react` | ^19.2.8 / 6.0.1 | 19.3.1 / 7.1.9 |
| Tailwind / `@tailwindcss/vite` | ^4.3.3 | 4.3.5 |
| TypeScript | ^6.0.3 | 6.0.3 |
| Svelte | none | 5.60.0 |
| Node / pnpm | >=22.12 / 11.17.0 | 26.14.0 / 12.25.1 |

Ported code is always rewritten against Cotton's pins, never against Astroplate's.

## License obligations

MIT allows copying, modifying and redistributing. Any file ported substantially as-is keeps the copyright notice of Zeon Studio. Rewritten code that only follows the same pattern needs no notice.

## How Astroplate is organized

```text
src/
├── config/          config.json, menu.json, social.json, theme.json
├── content/         Markdown/MDX by collection (blog, authors, pages, sections, …)
├── content.config.ts  Collections with glob loaders and Zod schemas
├── hooks/           React hooks (useTheme)
├── layouts/
│   ├── Base.astro   Root layout: <head>, SEO, fonts, header, footer
│   ├── PostSingle.astro
│   ├── components/  Small .astro pieces
│   ├── partials/    Page sections (.astro)
│   ├── helpers/     Interactive React islands (.tsx)
│   └── shortcodes/  React components auto-imported into MDX
├── lib/             contentParser, taxonomyParser, utils/*
├── pages/           Routes, including [regular], blog/[single], tags/[tag]
├── styles/          main.css + generated-theme.css + layered CSS files
└── types/
scripts/             themeGenerator, jsonGenerator, llmsGenerator, removeDarkmode
```

Path aliases in `tsconfig.json`: `@/components/*`, `@/shortcodes/*`, `@/helpers/*`, `@/partials/*`, `@/*` → `src/`.

### Data flow

1. Content lives in `src/content/<collection>/*.md(x)`.
2. `content.config.ts` validates frontmatter with Zod (`z.coerce.date()`, array defaults as factories).
3. Pages call `getCollection()` and `getStaticPaths()` and wrap the result in `Base.astro`.
4. Interactive parts are React islands with `client:*`.

### Configuration in JSON

- `config.json`: site (title, base_url, logo), settings (search, sticky_header, theme_switcher, default_theme, pagination), metadata (SEO defaults), llms output, third-party toggles.
- `menu.json`: header and footer navigation, nested children.
- `social.json`: social links; empty values hide the icon.
- `theme.json`: colors for `default` and `darkmode`, font families in Google Fonts syntax (`Heebo:wght@400;600`), base size and scale.

### Theming engine

- `scripts/themeGenerator.js` turns `theme.json` into `src/styles/generated-theme.css` (`--color-primary`, `--color-darkmode-primary`, font sizes `h1`…`h6`). It runs before `dev` and `build`; the generated file is never edited by hand.
- Fonts come from `theme.json` through Astro's built-in Fonts API (`fonts:` in `astro.config.mjs`, `<Font cssVariable preload />` in `Base.astro`).
- `main.css` imports Tailwind, plugins (`@tailwindcss/forms`, `@tailwindcss/typography`, `tailwind-bootstrap-grid`), the generated theme, and layered files (`base`, `components`, `navigation`, `buttons`, `search`, `utilities`).
- Components use token utilities (`bg-body`, `text-text-dark`, `dark:bg-darkmode-body`), never raw hex values.

### Dark mode in Astroplate

- `@custom-variant dark (&:where(.dark, .dark *));` with the `.dark` class on `<html>`.
- `ThemeSwitcher.astro` is a checkbox toggling `dark` ↔ `light`, stored in `localStorage.theme`; `settings.default_theme` accepts `system`.

## Component catalog

### Astro (`layouts/components`, `layouts/partials`)

- `Logo`: light and dark logo variants from `config.site`.
- `ImageMod`: wrapper over `astro:assets` `<Image>` that accepts string paths.
- `ThemeSwitcher`: two-state theme toggle.
- `Breadcrumbs`, `Pagination`, `Share`, `Social`, `AuthorCard`, `BlogCard`, `TwSizeIndicator` (dev breakpoint badge).
- Partials: `Header` (menu from `menu.json`, mobile toggle with a CSS-only checkbox), `Footer`, `PageHeader`, `PostSidebar`, `CallToAction`, `Testimonial` (uses `astro-swiper`).

### React (`layouts/helpers`, `layouts/shortcodes`)

- Helpers: `SearchModal` + `SearchResult` (reads `search.json`), `Announcement` (dismissible banner with expiry), `Disqus`, `DynamicIcon` (`react-icons`).
- Shortcodes auto-imported into MDX via `astro-auto-import`: `Button`, `Accordion`, `Notice`, `Tabs`/`Tab`, `Video`, `Youtube` (`@justinribeiro/lite-youtube`).

### Utilities (`lib`)

- `contentParser.astro`: `getSinglePage(collection)` filtering drafts.
- `taxonomyParser.astro`: categories and tags.
- `utils/`: `dateFormat` (date-fns), `readingTime`, `similarItems`, `sortFunctions`, `taxonomyFilter`, `textConverter` (`slugify`, `humanize`, `plainify`, `markdownify` via `marked`), `bgImageMod`.

## Scripts

- `themeGenerator.js`: `theme.json` → `generated-theme.css`; `--watch` in dev.
- `jsonGenerator.js`: builds `.json/search.json` from searchable content folders.
- `llmsGenerator.js`: after build, writes `llms.txt`, `llms-full.txt` and per-page `.md`, controlled by `config.llms`.
- `removeDarkmode.js`: strips dark-mode classes and the switcher.
- `dev` runs generators with `concurrently`; `build` runs them in sequence, then `astro build`, then `llmsGenerator`.

## What's new

- 2026-07-28: dependencies upgraded; `astro.config.mjs` imports cleaned up (Astro 7.1.4, React 19.2.8).
- 2026-07-25: Sitepins CMS component snippets and schemas.
- 2026-06-23: upgraded to Astro 7 (Sätteri default, `markdown.processor: unified()` for remark plugins, Fonts API).
- 2026-06-03: moved from yarn to pnpm; `buildDrafts` and `buildFuture` flags.
- 2026-04-26: LLM docs generation (`llms.txt`).

## Porting rules for Cotton

Every piece taken from Astroplate goes through these rules before it lands here:

- Astro first. React helpers and shortcodes become `.astro` components; anything that truly needs client state becomes a Svelte 5 island. React stays only for third-party React components.
- Typed `interface Props` on every component, parameters instead of reading `config.json` directly inside the component.
- No comments in the ported code.
- Cotton's `src/` layout: `components/`, `layouts/`, `pages/`, `styles/`, `lib/`. Astroplate's `layouts/components|partials|helpers|shortcodes` split is not reproduced.
- Theme: Cotton is dark-only, with no theme switch and no `dark:` variant. Ported `dark:` classes are resolved to their dark value, expressed with the tokens of `src/styles/global.css`.
- Dependencies are added only when a ported piece needs them, pinned exactly, with their own page here.

### Not adopted

- Netlify (`netlify.toml`), Docker, wrangler scripts, Sitepins CMS config.
- Google Tag Manager and Disqus.
- `concurrently`, `prop-types`, `tailwind-bootstrap-grid`.
- Astroplate's `AGENTS.md`, `.agents/` and `.mcp.json`: Cotton keeps its own harness.

## Sources

- https://github.com/zeon-studio/astroplate (tree at `501646d`)
- `.agents/skills/astro-template-guidance/references/*.md` in the same repository
- https://astroplate.netlify.app (demo)
