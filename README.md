# dsh-opencode-go-usage

[English](README.md) | [中文](README.zh.md)

[![npm](https://img.shields.io/npm/v/%40koco-co%2Fdsh-ocgo-usage)](https://www.npmjs.com/package/@koco-co/dsh-ocgo-usage)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (dsh) bundle that shows your
[OpenCode Go](https://opencode.ai/docs/go/) subscription usage in the web GUI's composer tool row,
next to the model selector.

It is the web counterpart of [pi-ocgo-usage](https://github.com/v587d/pi-ocgo-usage): percent and
reset countdown for the three usage windows (rolling 5-hour / weekly / monthly), colour-coded by
severity, so a window running out is visible before requests get rate-limited.

```
OpenCode Go: 5h 7% · wk 2% · mo 1% · upd 20:15
```

## Screenshot

![The OpenCode Go chip in the composer tool row, with the usage popup open above it](docs/screenshot.png)

## Features

- **Three windows** — rolling 5-hour, weekly, and monthly percent with reset countdowns.
- **Per-window thresholds** — each window turns amber and then red at its own warn/critical
  percentage; a rate-limited window is always red. The rolling window warns earliest, the monthly
  window latest.
- **Data freshness** — `upd HH:MM` shows when the last successful fetch happened.
- **Light polling** — the chip polls every 10 s (and immediately when the tab becomes visible); the
  host caches the provider result for 300 s (configurable) and backs off for 60 s after a failure, so
  opencode.ai is not hammered.
- **Provider-aware** — visible only while the session's current model uses the `opencode-go`
  provider. Visibility follows the composer model directory (subscribed to, so a model switch hides
  or restores the chip immediately; a fresh session already shows it because the shared model
  catalog default applies before the first message).
- **Reads the key DSH already has** — resolves the `OPENCODE_GO_API_KEY` credential DSH stores for
  the `opencode-go` provider; no cookie, workspace id, or extra configuration is required.
- **Optional manual override** — the chip's **Set** panel accepts another API key. The key is
  validated with a real usage request before it is saved, and a rejected key is never written. A
  manual key takes precedence over the automatic one.
- **Graceful errors** — a missing key shows `<err:noconfig>`, a rejected key `<err:unauthorized>`,
  an HTTP failure `<err:httpXXX>`; clicking the failing chip opens the Set panel directly.
- **The key never reaches the browser** — the page only talks to same-origin `/api/ocgo-usage`
  endpoints; the automatic key stays on the host, and the Set panel only ever sees `••••` plus the
  last four characters.

## Requirements

- DeepSeek Harness `^0.4.0-rc.1`, web profile (use `1.1.0` or newer; `1.0.1` is for DSH `0.2.x`).
- The `opencode-go` model provider configured in DSH with an API key (Settings → Models →
  `opencode-go`).
- pnpm available on `PATH` when installing from the CLI (`dsh plugin` forwards to pnpm).

## Install

This is a standard dsh **bundle**: `package.json` declares `dsh.bundle`, so installing it adds the
package to the profile and its patch inserts the plugin row. The repository ships the prebuilt
`lib/`, so installing needs no build step or build permission.

### From npm (recommended)

```sh
dsh plugin --profile web add @koco-co/dsh-ocgo-usage
```

For the Electron desktop app, open **Settings → Plugins** and add the same package spec through the
in-app plugin manager. The `desktop` profile is managed by the application and the CLI refuses to
write it.

### From GitHub

```sh
dsh plugin --profile web add github:koco-co/dsh-opencode-go-usage
```

The in-app plugin manager accepts the same GitHub spec (a commit-pinned spec is recommended).

### Local development

```sh
git clone https://github.com/koco-co/dsh-opencode-go-usage.git
cd dsh-opencode-go-usage
pnpm install
pnpm build
dsh plugin --profile web add link:$(pwd)
```

Restart `dsh web` if it is already running and refresh the page. The chip appears in the composer
tool row next to the model selector.

## Usage

Click the chip to expand the detail panel: each window shows its full name, percentage, and reset
countdown. The footer offers **Set**, **Refresh**, and the last update time.

- The chip renders only when the session's current model uses `opencode-go`; switching the model
  hides or restores it immediately.
- If the key is missing or rejected, the chip renders an error state; click it to open the Set panel.
- Turn the plugin off by setting `enabled: false` on its config row in the profile's
  `cordis.patch.yml` (advanced).

## Configuration

### Automatic key (default, no configuration)

On every query the host resolves `OPENCODE_GO_API_KEY` through DSH's `credentials` service — the
same key you configured for the `opencode-go` provider. Once that provider is configured, the chip
shows real usage with no further setup.

### Manual override (optional)

Click the chip → **Set** → enter another API key → **Save** (or click outside / press Esc). The host
validates the key with a real usage request first:

- a valid key is written to `$DSH_HOME/ocgo-usage.json` and takes effect immediately;
- a rejected key (401/403) shows the error inside the panel and does **not** overwrite the existing
  configuration.

**Clear manual key** removes the override and returns to the automatic DSH key.

### Config file

`$DSH_HOME/ocgo-usage.json` (default `~/.dsh/ocgo-usage.json`), holds only the manual override:

```jsonc
{
  "apiKey": "oc_sk_...",
}
```

The file is written with `0600` permissions.

**Precedence:** manual override (config file) > DSH `OPENCODE_GO_API_KEY` credential > none (the chip
shows `noconfig`).

### Optional environment overrides

| Variable                 | Default               | Description                               |
| ------------------------ | --------------------- | ----------------------------------------- |
| `OPENCODE_GO_BASE_URL`   | `https://opencode.ai` | API base URL                              |
| `OPENCODE_GO_CACHE_TTL`  | `300`                 | host cache in seconds, clamped to 60–3600 |
| `OPENCODE_GO_TIMEOUT_MS` | `10000`               | HTTP timeout in milliseconds              |

## How it works

- **Host half** (`src/index.ts`, `src/service.ts`, `src/credentials.ts`, `src/api.ts`,
  `src/routes.ts`) resolves the DSH credential or the manual key, calls
  `GET https://opencode.ai/zen/go/v1/usage` with `Authorization: Bearer`, normalizes
  `usage.rolling / weekly / monthly` from `{ percent, resetsAt, status }` to
  `{ percent, resetInSec, status }`, and caches the result. It serves the browser through the
  same-origin JSON endpoints `/api/ocgo-usage`, `/api/ocgo-usage/refresh`, and
  `/api/ocgo-usage/config`.
- **Browser half** (`src/client/`) registers the chip in the `conversation.input.right` slot, polls
  the host endpoints every 10 s, colours the three windows by severity, and decides visibility from
  the subscribed composer model directory (catalog-default aware).

The browser never sees the full key; fetching and normalization happen entirely on the host.

## Security

- The API key is stored by DSH's credentials service; the plugin reads it per query through
  `ctx.credentials.resolve()`, never logs it, and never puts it into error messages.
- A manual override is written to `$DSH_HOME/ocgo-usage.json` with `chmod 600`; the browser only sees
  a masked tail.
- Saving a manual key requires one real usage request first, so a typo is not persisted.
- The config write endpoint requires `application/json`, which forces a CORS preflight for
  cross-origin pages.

## Development

```sh
pnpm install
pnpm typecheck   # tsc -b --pretty false
pnpm lint        # oxlint src
pnpm format      # prettier --write .
pnpm test        # vitest run
pnpm build       # tsc -b && tsdown → lib/
pnpm check       # typecheck + lint + test + build
pnpm pack:check  # inspect the packed tarball file list
```

The client build preset (`shared/tsdown.client.ts`) is adapted from
[dsh-balance-meter](https://github.com/Ghost011118/dsh-balance-meter) (BSD-3-Clause), itself a copy
of the official DSH `packages/client/tsdown.client.ts`; it emits the
`window.__ModuleLoader__.load({ id, factory })` closure-factory artifact the web shell expects. See
[THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

## Compatibility

- DeepSeek Harness `^0.4.0-rc.1`.
- Node.js `^24.22.3 || >=26.13.1` for building from source.

## License

MIT — see [LICENSE](./LICENSE).

## Changelog

See [CHANGELOG.md](./CHANGELOG.md).
