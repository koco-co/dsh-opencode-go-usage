# dsh-opencode-go-usage

[English](README.md) | [中文](README.zh.md)

[![npm](https://img.shields.io/npm/v/%40koco-co%2Fdsh-ocgo-usage)](https://www.npmjs.com/package/@koco-co/dsh-ocgo-usage)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (dsh) bundle that shows your
[OpenCode Go](https://opencode.ai/docs/go/) subscription usage in the web GUI's composer tool row,
next to the model selector.

It is the web counterpart of [pi-ocgo-usage](https://github.com/v587d/pi-ocgo-usage): percent and
reset countdown for the three usage windows (rolling 5-hour / weekly / monthly), colour-coded on
the same ramp as the context-usage ring, so a window running out is visible before requests get rate-limited.

```
GO 5h 7% · wk 2% · mo 1% ⌄
```

## Screenshots

Used quota (default):

![The OpenCode Go usage panel showing used quota, with the composer chip beneath it](docs/screenshot.png)

Remaining quota:

![The OpenCode Go usage panel showing remaining quota, with the composer chip beneath it](docs/screenshot-remaining.png)

## Features

- **Three windows at a glance** — rolling 5-hour, weekly, and monthly percentages are shown inline
  in the chip, each separated by `·`.
- **Native-style usage panel** — click the chip to open a detached card above the composer.
  It follows the native model menu: fit-content width (240–420 px), 12 px corners, translucent host surface, elevation shadow, and
  an above-then-below flip when space is tight. Each row shows the full period name on the left and
  the percentage plus reset countdown on the right, with a 3 px used-percentage bar underneath in
  the window's ramp colour. There is no settings button, input, or key editor.
- **Theme-aware** — the chip, panel and GO mark use DSH semantic tokens and follow light and dark
  themes automatically.
- **Used or remaining** — a footer icon button switches the chip numbers, panel percentages and
  bar length between used quota (default) and remaining quota. Colours always follow the used
  percentage. The choice is remembered per browser.
- **Footer status** — a refresh icon button re-queries immediately, and `Updated HH:MM` (the last
  successful update time) sits beside it.
- **Shared usage ramp** — colours reuse the dsh-claude-style context-occupancy ramp: green below
  40 %, blending to orange by 62 % and to red by 80 % (OKLCH interpolation), with separate muted
  light/dark stop sets and contrast-safe text. The same ramp applies to every window; a
  rate-limited window is always red.
- **Data freshness** — successful refreshes keep the last snapshot on screen; a failed refresh
  shows `Refresh failed` briefly while the previous percentages remain visible.
- **Light polling** — the chip polls every 10 s while visible (and immediately when the tab becomes
  visible again); the host caches the provider result for 300 s (configurable) and backs off for
  60 s after a failure, so opencode.ai is not hammered.
- **Provider-aware** — visible only while the session's current model uses the `opencode-go`
  provider. Visibility follows the composer model directory, so a model switch hides or restores
  the chip immediately; a fresh session already shows it before the first message.
- **Uses DSH's key only** — resolves the `OPENCODE_GO_API_KEY` credential DSH stores for the
  `opencode-go` provider. The plugin has no manual key override, does not write credentials, and
  does not need a cookie or workspace id.
- **Clear key states** — if the key is missing or rejected, the chip becomes `API key not set`;
  clicking it opens **Settings → Models**, where the opencode-go credential is configured. A
  transient failure without data shows `Query failed` and retries on click.

## Requirements

- DeepSeek Harness `^0.4.0-rc.2`, web profile (use `1.2.0` or newer; `1.1.0` targets DSH
  `0.4.0-rc.1`, and `1.0.1` is for DSH `0.2.x`).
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

- The chip renders only when the session's current model uses `opencode-go`; switching the model
  hides or restores it immediately.
- Click the chip to open the detached usage panel. Each row shows the full window name, percentage,
  remaining time until reset, and a used-percentage bar. Click the chip again, click outside, or
  press Esc to close it.
- Click the icon button at the left of the footer to switch between used quota (default) and
  remaining quota. The chip numbers, panel percentages and bar lengths change together; colours
  stay tied to the used percentage, and the choice is saved in this browser.
- Use the refresh button in the footer to fetch immediately. `Updated HH:MM` is the time of the last
  successful fetch. If that refresh fails, the previous usage stays visible and `Refresh failed` appears
  briefly.
- If the key is missing or rejected, the chip shows `API key not set`; click it to open **Settings →
  Models**.
- Turn the plugin off by setting `enabled: false` on its config row in the profile's
  `cordis.patch.yml` (advanced).

## Configuration

### API key

No plugin-side key setup is needed. On every query the host resolves `OPENCODE_GO_API_KEY` through
DSH's `credentials` service — the same key you configured for the `opencode-go` provider. Missing
or rejected keys are handled by pointing you to DSH Settings → Models.

Earlier versions offered a manual override stored in `$DSH_HOME/ocgo-usage.json`. That override is
no longer read, and the plugin no longer writes credentials or exposes any `/api/ocgo-usage/config`
endpoint. If an old file contains an `apiKey`, it is ignored and can be deleted.

### Optional tuning

The same `$DSH_HOME/ocgo-usage.json` file may hold non-secret tuning values:

```jsonc
{
  "baseUrl": "https://opencode.ai",
  "cacheTTL": 300,
  "timeoutMs": 10000,
}
```

They can also be overridden with environment variables:

| Variable                 | Default               | Description                               |
| ------------------------ | --------------------- | ----------------------------------------- |
| `OPENCODE_GO_BASE_URL`   | `https://opencode.ai` | API base URL                              |
| `OPENCODE_GO_CACHE_TTL`  | `300`                 | host cache in seconds, clamped to 60–3600 |
| `OPENCODE_GO_TIMEOUT_MS` | `10000`               | HTTP timeout in ms, at least 1000         |

## How it works

- **Host half** (`src/index.ts`, `src/service.ts`, `src/credentials.ts`, `src/api.ts`,
  `src/routes.ts`) resolves DSH's `opencode-go` credential, calls
  `GET https://opencode.ai/zen/go/v1/usage` with `Authorization: Bearer`, normalizes
  `usage.rolling / weekly / monthly` from `{ percent, resetsAt, status }` to
  `{ percent, resetInSec, status }`, and caches the result. It serves the browser through the
  same-origin JSON endpoints `/api/ocgo-usage` and `/api/ocgo-usage/refresh`.
- **Browser half** (`src/client/`) registers the chip in the `conversation.input.right` slot, polls
  the host endpoints every 10 s, colours usage along the shared ramp, and decides visibility from
  the subscribed composer model directory (catalog-default aware). The usage panel is rendered in
  a document portal so the composer's overflow cannot clip it, and is positioned against the chip's
  live viewport rect.
- The browser never sees the full key; fetching and normalization happen entirely on the host.

## Security

- The API key is stored only by DSH's credentials service; the plugin reads it per query through
  `ctx.credentials.resolve()`, never logs it, and never puts it into error messages.
- The plugin stores no keys and exposes no key-writing endpoint. A legacy `apiKey` in the config
  file is ignored.
- Usage data reaches the browser only through same-origin host endpoints.

## Development

```sh
pnpm install
pnpm typecheck   # tsc -b --pretty false
pnpm lint        # oxlint src
pnpm format      # prettier --write .
pnpm format:check
pnpm test        # vitest run
pnpm test:coverage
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

- DeepSeek Harness `^0.4.0-rc.2`.
- Node.js `^24.22.3 || >=26.13.1` for building from source.

## License

MIT — see [LICENSE](./LICENSE).

## Changelog

See [CHANGELOG.md](./CHANGELOG.md).
