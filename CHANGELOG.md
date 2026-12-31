# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.4.1] - 2026-12-31

### Fixed

- Published tarballs now include the README screenshot assets referenced by both READMEs, so
  npm-installed users can see both quota-mode images on the DSH plugin Overview. The packaging
  check now verifies that every local image referenced by a README is present in the tarball.

## [1.4.0] - 2026-12-31

### Added

- Usage panel footer icon button to switch between used (default) and remaining quota.
  The percentage, bar length and the chip's `5h / wk / mo` numbers follow the choice; colours
  always follow the used percentage and a rate-limited window shows 0 % remaining. The
  preference is kept per device in `localStorage` and synced across tabs.

### Changed

- The English and Chinese READMEs now document the footer switch and show both the used (default)
  and remaining modes. `screenshots.json` lists both images, the package and marketplace
  descriptions mention the switch, and the 256 px marketplace icon is restored.

## [1.3.0] - 2026-12-31

### Changed

- Usage colours now reuse the dsh-claude-style context-occupancy ramp: green →
  orange → red stops at 40 / 62 / 80 %, OKLCH blending, separate light/dark
  stop sets (following the host's `data-ds-dark-theme`) and contrast-safe text
  ink. The per-window warn/critical thresholds are gone; rate-limited windows
  pin to the red end.
- Usage panel now follows the native model menu: fit-content width (240–420 px),
  regular-weight text through label tokens, and a 34 px footer row.
- CI now enforces `pnpm format:check` and pins GitHub Actions to immutable
  commit SHAs; Dependabot tracks npm and Action updates with cooldown periods.
- `vitest` and `@vitest/coverage-v8` are pinned to the same version.
- The release workflow now creates a GitHub Release for each version tag after
  npm publication (or idempotently skips it when the package version was already
  published).

### Added

- Contributor Covenant Code of Conduct and a concise `AGENTS.md` guide for coding
  agents.

### Fixed

- Version links now point at existing releases, and historical untagged entries no
  longer expose broken compare links.
- The generated client bundle no longer embeds the builder's absolute path in CSS
  module metadata.
- The usage chip now localizes known host failure codes in both languages instead
  of inserting the host's English detail; unknown codes still fall back to it.
- Request failures now preserve their original `cause`, configured timeouts are
  clamped to at least one second, and the non-fatal model-directory load fallback
  is documented. Coverage now includes every file under `src/`, with new tests for
  credential resolution, the client entry, accent colors, dock fallback states and
  both locale tables.

## [1.2.0] - 2026-12-31

### Changed

- Upgraded for DeepSeek Harness `0.4.0-rc.2` (`engines.dsh`, host/web dependency
  versions and peer range now target `0.4.0-rc.2`, with client locale and
  settings types imported from the DSH `0.4.x` `/client` entrypoints).
- Restyled the composer chip to match the native model-selector trigger, and
  replaced the in-card usage popover with a detached 280 px overview panel:
  portal-rendered, upright over the chip and flipping below when space is tight,
  using the host's translucent menu material, 12 px radius, elevation shadow and
  spacing. Rows show full window names with percentage, reset countdown and a
  3 px used-percentage bar; the footer has a refresh icon button and `更新于 HH:MM`.
  The GO mark follows the active theme through DSH label tokens.
- Removed the manual API-key override, key editor and `/api/ocgo-usage/config`
  write endpoint. The plugin reads only the `opencode-go` credential managed by
  DSH; a missing or rejected key now shows `API Key 未设置` and clicking the chip
  opens DSH Settings → Models. Legacy `apiKey` values in the config file are
  ignored.
- Temporary read failures are now human-readable: no-data failures show
  `查询失败`, while a failed refresh keeps the previous usage visible and flashes
  `刷新失败` briefly.

### Added

- Updated service, config and route tests for the DSH-only credential path and
  removal of the config write endpoint.
- Keyboard and pointer dismissal for the panel (outside click / Escape, focus
  returned to the chip), viewport clamping and live repositioning.

### Fixed

- The usage panel is no longer clipped by the composer's overflow and stays
  above the chip when toggled.
- Re-evaluating a rebuilt client bundle in a live page now updates its existing
  `data-plugin-css` stylesheet instead of keeping stale hashed class rules.
- Provider switches close an open panel and immediately stop polling.

## [1.1.0] - 2026-12-29

### Changed

- Upgraded for DeepSeek Harness `0.4.0-rc.1`: client slot types and locale
  augmentation now target `@deepseek-ai/dsh-client-ui-slots/client`, and
  peer/build dependencies are aligned with DSH `0.4.0-rc.1`, Cordis `4.3`, and
  React `19.3`.
- `engines.dsh` is now `^0.4.0-rc.1`, and source builds require Node.js
  `^24.22.3 || >=26.13.1`. Users on DSH `0.2.x` should stay on `1.0.1`
  (`0.3.x` has no supported release).

## [1.0.1] - 2026-12-04

### Fixed

- Show the chip in a fresh session before the first message, and react to model
  switches immediately, by reading the composer model directory's selection
  (which falls back to the shared model catalog default) instead of the raw
  session projection.

## [1.0.0] - 2026-12-04

First release under the scoped package name, standardized to the official DeepSeek Harness plugin
layout and prepared for npm publication and dsh-market listing.

### Added

- Original icon (`icon.svg`, 36×36 three-segment ring gauge in the feature palette) and localized
  plugin metadata (`locale/en.json`, `locale/zh.json`) for the DSH plugin manager and WebUI.
- Automated checks: Prettier, oxlint, `scripts/check-pack.mjs`, GitHub Actions CI, and a
  tag-triggered release workflow that publishes with npm provenance.
- Community files: `CONTRIBUTING.md`, `SECURITY.md`, issue templates, pull request template.
- `THIRD_PARTY_NOTICES.md` covering the build preset adapted from dsh-balance-meter.

### Changed

- Package renamed to `@koco-co/dsh-ocgo-usage` (repository name unchanged) and version reset to
  `1.0.0`.
- Documentation rewritten in English (`README.md`) with a Chinese translation (`README.zh.md`);
  obsolete cookie/workspace-id instructions removed.
- The bundle's client registration id now matches the package name, as required by the web client
  loader (`/plugins/<package-name>/…`).
- Build config reduced to the host entry point; `src/invariant.ts` (an unused self-check module)
  and its `./invariant` export were removed.
- Code formatted and linted; the composer chip was refactored into smaller hooks with unchanged
  behaviour.

### Fixed

- Usage colours now use the muted green/amber/red palette on both light and dark tiles instead of
  the previous high-saturation colours.

## 0.2.3 - 2026-12-04

### Changed

- Muted per-window threshold colours: light `#46784e` / `#a3681f` / `#a63f3f`, with dark-mode
  variants `#86b58f` / `#d8a25f` / `#e08585`.

## 0.2.2 - 2026-12-04

### Added

- Per-window thresholds: the rolling 5-hour window warns at 50% and is critical at 80%, the weekly
  window at 65%/85%, and the monthly window at 80%/90%; rate-limited windows are always critical.

## 0.2.1 - 2026-12-04

### Changed

- Usage is fetched with the `opencode-go` API key
  (`GET https://opencode.ai/zen/go/v1/usage`) instead of scraping the console page with a cookie and
  workspace id.
- The key is resolved automatically from DSH's `credentials` service (`OPENCODE_GO_API_KEY`), with
  an optional manual override in the **Set** panel that is validated before being saved.
- Removed the cookie/workspace-id configuration path, environment variables, and UI.

## 0.2.0 - 2026-12-04

### Changed

- Adapted to DeepSeek Harness `0.2.2-rc.5`: scoped client context, DSH client type augmentations,
  `conversation.input.right` slot, and the `modelSelection` session projection for provider
  detection.
- Declared `engines.dsh` and current peer ranges so the plugin passes the 0.2.x compatibility gate.

## 0.1.1 - 2026-11-28

### Added

- Initial public version: OpenCode Go usage in the DeepSeek Harness composer (rolling, weekly, and
  monthly windows with reset countdowns).

[Unreleased]: https://github.com/koco-co/dsh-opencode-go-usage/compare/v1.4.1...HEAD
[1.4.1]: https://github.com/koco-co/dsh-opencode-go-usage/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/koco-co/dsh-opencode-go-usage/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/koco-co/dsh-opencode-go-usage/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/koco-co/dsh-opencode-go-usage/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/koco-co/dsh-opencode-go-usage/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/koco-co/dsh-opencode-go-usage/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/koco-co/dsh-opencode-go-usage/releases/tag/v1.0.0
