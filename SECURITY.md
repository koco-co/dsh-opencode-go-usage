# Security Policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.x     | Yes       |
| 0.x     | No        |

## Reporting a vulnerability

Please do not open a public issue for security problems. Report them privately through
[GitHub Security Advisories](https://github.com/koco-co/dsh-opencode-go-usage/security/advisories/new).

Include the affected version, the DeepSeek Harness version, a description of the issue, and steps to
reproduce. You can expect an initial response within a few days; coordinated disclosure is preferred.

## What the plugin does with credentials

- The OpenCode Go API key is resolved on the host for each query through DSH's `credentials`
  service (`OPENCODE_GO_API_KEY`), the same key configured for the `opencode-go` provider. The
  plugin never asks for, stores, or writes an API key. A legacy `apiKey` value in
  `$DSH_HOME/ocgo-usage.json` is ignored; that file may hold non-secret tuning values only.
- The key is never sent to the browser, never logged, and never included in error messages. The page
  only receives normalized usage windows and browser-safe error details.
- The plugin exposes no endpoint for saving configuration or credentials; the legacy
  `/api/ocgo-usage/config` write endpoint was removed in v1.2.0.
- Usage requests are sent only to `https://opencode.ai` (or an explicitly configured
  `OPENCODE_GO_BASE_URL` / non-secret `baseUrl`), with the key in the `Authorization` header.

If you find a path that exposes the key or writes it insecurely, treat it as a vulnerability and
report it as described above.
