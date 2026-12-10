# Cloudflare Workers

> syv-pj-mgr uses `@astrojs/cloudflare` (on-demand `/api/*` proxy plus prerendered pages), a Service Binding `BACKEND` and a custom domain behind Access. The project decisions live in [INFRASTRUCTURE.md](../INFRASTRUCTURE.md); the notes below are the generic template reference.

The template default is a static Astro build served by a Cloudflare Worker with static assets. `wrangler.jsonc` describes the Worker; it is configuration, not a dependency. Wrangler is not a project dependency: the deploy workflow runs it with `pnpm dlx`.

## Configuration

```jsonc
{
  "name": "cotton-astro-template",
  "compatibility_date": "2026-12-01",
  "workers_dev": true,
  "preview_urls": false,
  "assets": { "directory": "./dist", "not_found_handling": "404-page" }
}
```

- `name`: Worker name. Workers Builds requires it to match the Worker in the dashboard.
- `compatibility_date`: date of the runtime behavior the Worker opts into.
- `workers_dev`: publishes on `<name>.<account-subdomain>.workers.dev`.
- `preview_urls`: `false` keeps per-version preview URLs off, since Access protects only the main hostname.
- `assets.directory`: `./dist`, output of `astro build`.
- `assets.not_found_handling`: `"404-page"` serves the nearest `404.html`; the alternative is `"single-page-application"`.
- `assets.html_handling`: optional; `"auto-trailing-slash"` (default), `"force-trailing-slash"`, `"drop-trailing-slash"`, `"none"`.
- `main` and `@astrojs/cloudflare` are needed only for on-demand rendering.
- `.assetsignore` in the assets directory excludes files from upload.

## Deploy paths

### GitHub Actions (in use)

- `.github/workflows/deploy.yml`: on push to `main`, `pnpm build` then `pnpm dlx wrangler@4.100.0 deploy`.
- Needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository secrets.

### Workers Builds (Git integration, alternative)

- Dashboard: Workers & Pages → the Worker → Settings → Builds → connect the GitHub repository.
- Build command: `pnpm build`.
- Deploy command: default `npx wrangler deploy`.
- Build variables and secrets exist only during build and deploy, not at runtime.

### Local, conditional

IF wrangler is installed and authenticated for the target account on this system, THEN:

```sh
pnpm build
wrangler deploy
```

Check first:

- `wrangler --version` succeeds.
- `wrangler whoami` lists the target account, or `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` are set.

Otherwise, do not deploy from the local machine.

## Environment variables (only for local wrangler)

- `CLOUDFLARE_ACCOUNT_ID`: target account.
- `CLOUDFLARE_API_TOKEN`: API token with `Workers Scripts: Edit` on that account.
- They belong to the system that runs wrangler, never to this repository.

## What's new

Reference wrangler: 4.170.0 (npm `latest` on 2026-12-02).

- wrangler 4.170.0: default `compatibility_date` for new projects is 2026-11-29; `type` and `zone_id` config keys emit removal warnings.
- wrangler 4.169.1: autoconfig for static sites adds `node_modules`, `.cloudflare` and config files to `.assetsignore`; broken asset symlinks fail the build unless ignored.
- wrangler 4.169.0: `oidc_tokens` binding; `linux/arm64` container images (not used here).

## Old patterns to avoid

- Cloudflare Pages for new projects → Workers with static assets.
- `wrangler.toml` → `wrangler.jsonc`.
- Workers Sites (`[site]`, `site.bucket`) → `assets.directory`.
- Account ID or tokens committed to the repo → environment variables.

## Sources

- https://developers.cloudflare.com/workers/static-assets/
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
- https://developers.cloudflare.com/workers/wrangler/configuration/
- https://docs.astro.build/en/guides/deploy/cloudflare/
- https://raw.githubusercontent.com/cloudflare/workers-sdk/main/packages/wrangler/CHANGELOG.md
