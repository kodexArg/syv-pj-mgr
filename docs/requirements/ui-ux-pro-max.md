# UI/UX Pro Max 2.15.0

Agent skills for UI/UX design, vendored as-is into `.agents/skills/`. They are agent tooling, not a site dependency: nothing in `src/` imports them and the build does not read them.

## Version check

- Repository: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Pinned snapshot: `skill.json` version 2.15.0, commit `eceaaca` (2026-12-03).
- Copied from upstream `.claude/skills/`, unchanged. License: MIT, "Copyright (c) 2024 Next Level Builder", kept in `.agents/skills/LICENSE-ui-ux-pro-max`.

## Skills

- `ui-ux-pro-max`: searchable styles, palettes, font pairings, UX rules and per-stack rules (Astro, Svelte, HTML + Tailwind). The main entry point.
- `design-system`: three-layer tokens (primitive, semantic, component).
- `ui-styling`: shadcn/ui + Tailwind. In this project only its Tailwind and accessibility guidance applies; shadcn/ui is React and does not enter by choice.
- `brand`, `design`, `banner-design`, `slides`: brand, logos, banners and HTML decks; outside the site code.

## Running the scripts

- Python (`*.py`): `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --stack astro`. No external packages. On Windows, `py -3` if `python3` is missing.
- Node (`*.cjs`): `pnpm exec node <script>`, never the system `node`.
- Some `design` actions call external image APIs (Gemini and others) and need their own keys; none is configured in this project.

## Precedence

`AGENTS.md` and `docs/` win over these skills. In particular:

- Components are Astro; a skill's React or shadcn/ui example is translated to Astro, not copied.
- Colors come from the tokens in `src/styles/global.css`; a palette the skill suggests is applied there, not inline.
- The docs do not fix pages, menus or concrete design; a skill's recommended layout lives only in code.

## Updating

Replace the seven folders from a new upstream commit, unchanged, and bump the version and commit here and in [REQUIREMENTS.md](../REQUIREMENTS.md) in the same commit.
