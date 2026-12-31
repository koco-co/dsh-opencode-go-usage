# AGENTS.md

Guidance for coding agents working in this repository. Project conventions and the pull-request
workflow live in [CONTRIBUTING.md](CONTRIBUTING.md); credential handling is documented in
[SECURITY.md](SECURITY.md).

## Layout

- `src/*.ts` is the host half: config, credential resolution, the usage API client, service and
  cache, HTTP routes, provider checks and DSH registration.
- `src/client/` is the browser half: the DSH client entry, composer dock chip, usage panel, colour
  ramp, styles and localized strings. Client code must not import host-only modules.
- `src/shared/` and `scripts/` hold the build preset, shared bundle metadata and packaging checks.
- `lib/` is the tracked, generated plugin bundle. Rebuild it with `pnpm build`; never edit it by hand.

## Commands

```sh
pnpm install --frozen-lockfile
pnpm check          # typecheck + lint + tests + build
pnpm format:check
pnpm test:coverage
pnpm pack:check     # validate the packed tarball through scripts/check-pack.mjs
```

Run `pnpm check`, `pnpm format:check`, and `pnpm pack:check` before committing. Use Node.js
`^24.22.3 || >=26.13.1` and pnpm 11.7.0, as declared in `package.json`.

## Rules

- Keep `engines.dsh` and the DSH peer/build dependency range aligned with the release you target;
  check `CHANGELOG.md` for the current compatibility floor.
- Resolve the OpenCode Go key through DSH's `credentials` service on every query. Never send key
  material to the browser, write it to disk, log it, or hard-code it. The plugin does not offer a
  credential write endpoint or manual key storage.
- Show the chip only for the `opencode-go` provider. Use the composer model directory as the source
  of truth, with the session projection only as a fallback.
- Keep the client bundle dependency-free beyond the DSH seed modules (`react`,
  `react/jsx-runtime`, `@deepseek-ai/cordis`), and add no client-side network calls other than the
  plugin's own host routes.
- Add tests for behaviour changes, keep user-facing text in `src/client/locales.ts` for both `en`
  and `zh`, and update `CHANGELOG.md` under `[Unreleased]`.
- Use Conventional Commits with a concise description, matching the existing history (for example,
  `feat(client): ...` or `fix(api): ...`).

## Releases

Maintainers bump `package.json` and `CHANGELOG.md`, commit, create an annotated tag
(`git tag -a vX.Y.Z -m "vX.Y.Z"`), and push it. Never move or recreate a published tag. Pushing a
`v*` tag runs the release workflow, which publishes to npm with provenance when `NPM_TOKEN` is set.
