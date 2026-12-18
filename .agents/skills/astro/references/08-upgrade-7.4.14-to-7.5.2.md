# Upgrade 7.4.14 → 7.5.2

Checked 2026-12-18.

Sources:

- CHANGELOG `astro` 7.5.0, 7.5.1, 7.5.2: https://github.com/withastro/astro/blob/main/packages/astro/CHANGELOG.md
- Release notes 7.5.0: https://github.com/withastro/astro/releases/tag/astro%407.5.0
- npm metadata for `astro` (read only): engines `node >=22.23.4`, `pnpm >=7.1.0`. Peer `@astrojs/markdown-remark ^7.3.0` is listed on 7.4.14 too, so nothing changes for this repo.

## Risk summary

- No breaking changes in 7.5.x.
- Behavior changes worth a look: CSP hashes for islands (7.5.2, only with `security.csp`), island styles from `import()` now in the HTML (7.5.0), and `memoryCache` revalidation (7.5.2, unused here).
- Fixes that help here: the compiler `SIGILL` fix (7.5.0), prefetch `TypeError` fix (7.5.2).
- Experimental features added in 7.5.0 are off: collection metadata and collection storage drivers.
- Node: 7.5.2 needs `node >=22.23.4`. The repo uses Node 26.14.0, so it is fine.

## Steps

1. Pin the new version with exact syntax, since the repo pins exact versions: `pnpm add --save-exact astro@7.5.2`. Do not run it from this skill. The change belongs in its own PR.
2. Keep the adapter on 14.4.11 for the first step. It is a patch on 14.4.10 and its peers accept `astro ^7.4.0`. Move to 15.0.0 only in a second change; see the next section.
3. Optional: `@astrojs/svelte` 9.1.6 to 9.1.7, which peers `astro ^7.0.0`. Svelte 5.60.0 stays.
4. Update the docs in the same commit, as the repo rules require: `docs/REQUIREMENTS.md` and `docs/requirements/astro.md`. The second file still says 7.4.14 is current.
5. Run `pnpm build`. This is the minimum before a commit.
6. Run `pnpm dev` with the API on `http://127.0.0.1:8010`. Check the four `cadena-de-mando` pages that use `client:only="svelte"`, plus `briefcase`.
7. Run `pnpm preview` and check one prerendered page and one on-demand route.
8. Deploy by hand behind Cloudflare Access, per the repo rules.

## Adapter 15.0.0 (separate change)

- Requires `astro ^7.5.0`, so the Astro step comes first.
- Replace `wrangler.jsonc` with `cloudflare.config.ts` (imports from `cf/config`).
- Deploy with `cf`, not Wrangler. Update the deploy line in `docs/INFRASTRUCTURE.md` and `CLAUDE.md` in the same change, since the repo records infra decisions first.
- Update `docs/REQUIREMENTS.md` and its `requirements/` page in the same commit.

## Deploy tool version (check before deploying)

- `CLAUDE.md` and `docs/INFRASTRUCTURE.md` say `pnpm dlx wrangler@4.100.0 deploy`.
- `pnpm-lock.yaml` resolves `wrangler` to 4.172.1.
- The adapter 14.4.10 peer is `wrangler ^4.125.0`. The documented 4.100.0 is below that range. Whether it breaks the deploy is **sin confirmar**; align the version before the next deploy.
