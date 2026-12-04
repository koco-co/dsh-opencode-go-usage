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

- The OpenCode Go API key is resolved on the host from DSH's `credentials` service
  (`OPENCODE_GO_API_KEY`) or, if a user saves one, from `$DSH_HOME/ocgo-usage.json`
  (mode `0600`).
- The key is never sent to the browser, never logged, and never included in error messages. The page
  only receives masked tails (`••••` plus the last four characters).
- Saving a manual key requires a successful usage request first, so invalid keys are not persisted.
- Usage requests are sent only to `https://opencode.ai` (or an explicitly configured
  `OPENCODE_GO_BASE_URL`).

If you find a path that exposes the key or writes it insecurely, treat it as a vulnerability and
report it as described above.
