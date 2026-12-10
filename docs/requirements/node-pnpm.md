# Node.js + pnpm

Scope: only how this template gets its runtime and installs dependencies.

## Version check

### Node.js (pinned 26.14.0)

- Support status on 2026-12-02 (`nodejs/Release` `schedule.json`):
  - 26 (Lithium) 26.14.0: Active LTS until 2027-10-20, end of life 2029-04-30.
  - 24 (Krypton) 24.23.0: Maintenance LTS, end of life 2028-04-30.
  - 22 (Jod) 22.23.5: Maintenance LTS, end of life 2027-04-30.
- Engines: `astro` `>=22.23.4`, `@astrojs/react` `>=22.23.4`. No upper bound; all accept 26.x.

### pnpm (pinned 12.25.1)

- dist-tags on 2026-12-02: `latest` 12.25.1, `next-12` 12.26.0, `latest-11` 11.29.0.
- Verified on 12.25.1: `pnpm install` accepts every key in `pnpm-workspace.yaml`, including `node@runtime:26.14.0`, and `pnpm build` passes.

## Bootstrap

pnpm is the only prerequisite. It downloads the pinned Node through `devEngines.runtime`; the system Node is not used.

- Linux / macOS: `curl -fsSL https://get.pnpm.io/install.sh | sh -`
- Windows (PowerShell): `Invoke-WebRequest https://get.pnpm.io/install.ps1 -UseBasicParsing | Invoke-Expression`
- Alternative: `npm install -g pnpm@latest`

Then, in the repo:

```sh
pnpm install
pnpm dev
```

`packageManager` makes any installed pnpm switch to the pinned version.

## Settings used in this repo

### package.json

- `devEngines.runtime`: `{ "name": "node", "version": "<pin>", "onFail": "download" }`. pnpm resolves it, records it in the lockfile and runs scripts with that Node.
- `packageManager`: `pnpm@<pin>`.
- `engines.node`: floor for consumers; keep it aligned with the pin.

### pnpm-workspace.yaml

- `allowBuilds`: packages allowed to run install scripts (`esbuild`, `sharp`, `node@runtime:<pin>`). Unlisted packages with build scripts are blocked and fail with `ERR_PNPM_IGNORED_BUILDS`.
- `minimumReleaseAgeExclude`: exact versions exempt from the minimum release age (`svelte@5.60.0`).
- `saveExact: true`: new dependencies are written without `^` or `~`.

When the Node pin changes, update `devEngines.runtime.version`, `engines.node` and the `node@runtime:<version>` key in `allowBuilds` together.

## What's new

### pnpm

- 12.26.0 (2026-12-02): `minimumReleaseAge` also governs the Node version chosen by `devEngines.runtime`; `minimumReleaseAgeExclude` accepts exact-version patterns; `supportedArchitectures.resolve`/`.fetch`; lifecycle scripts use `/bin/sh` outside Windows.
- 12.25.0 (2026-11-29): rejects tarball/git/directory dependencies with an invalid `name`; `hoistingLimits: projects` replaces `workspaces`; `pnpm runtime unset`.
- 12.24.0 (2026-11-26): `pnpm audit engines`, `pnpm audit deprecations`; install checks footer; tarball security fix.
- 12.0.0 breaking changes relevant here: unknown keys in `pnpm-workspace.yaml` fail with `ERR_PNPM_UNRECOGNIZED_WORKSPACE_SETTINGS`; `--frozen-lockfile false` → `--no-frozen-lockfile`; bare `node` in the project follows the `devEngines` pin.

### Node.js

- 26.14.0 (2026-11-30): latest Active LTS.
- 22.23.4 (2026-10-20): Astro 7 engines floor.

## Sources

- https://pnpm.io/installation
- https://pnpm.io/package_json
- https://pnpm.io/settings
- https://github.com/pnpm/pnpm/releases
- https://raw.githubusercontent.com/nodejs/Release/main/schedule.json
- https://nodejs.org/dist/index.json
