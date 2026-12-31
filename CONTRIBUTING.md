# Contributing

Thanks for taking the time to improve `dsh-opencode-go-usage`. This project is a DeepSeek Harness
bundle, so it follows the dsh plugin conventions (`dsh.bundle` manifest, `cordis.patch.yml`,
`./client` and `./locale/*.json` exports, `lib/` shipped in the package).

## Development setup

Requirements: Node.js `^24.22.3 || >=26.13.1` and pnpm `11.7.0` (the exact version is pinned through the
`packageManager` field; `corepack enable` will select it).

```sh
pnpm install
pnpm build      # tsc -b && tsdown -> lib/
pnpm test
```

Useful scripts:

| Script               | Purpose                                     |
| -------------------- | ------------------------------------------- |
| `pnpm typecheck`     | TypeScript project build without emit       |
| `pnpm lint`          | oxlint over `src/`                          |
| `pnpm format`        | Prettier over the repository                |
| `pnpm format:check`  | Check formatting without rewriting files    |
| `pnpm test`          | Vitest unit and HTTP-route tests            |
| `pnpm test:coverage` | Vitest with V8 coverage                     |
| `pnpm build`         | Production build into `lib/`                |
| `pnpm check`         | typecheck + lint + test + build             |
| `pnpm pack:check`    | inspect the tarball that would be published |

To try the plugin in a harness while developing:

```sh
pnpm build
dsh plugin --profile web add link:$(pwd)
```

Restart `dsh web`, refresh the page, and select an `opencode-go` model to see the chip. The Electron
desktop profile is managed by the app; install through the in-app plugin manager instead.

## Pull requests

- Keep changes focused; describe the problem and the chosen behaviour in the PR description.
- Add or update tests for behaviour changes. Tests run against a real local HTTP server where the
  routes are involved.
- Run `pnpm check` and `pnpm pack:check` before pushing.
- Use conventional commit subjects (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`).
- Do not commit secrets, API keys, cookies, or personal harness configuration.

## Design constraints

- The API key must never be sent to the browser. Fetching and normalization happen on the host; the
  page only receives usage windows and never any key material. The key is resolved per query from
  DSH's credential store, and the plugin never writes credentials.
- The chip is only rendered while the session's current model uses the `opencode-go` provider,
  detected from the composer's live model directory (`ctx.modelDirectories`), with the
  `modelSelection` projection as a fallback when no directory is available.
- Keep the bundle dependency-free on the client beyond the DSH seed modules (`react`,
  `react/jsx-runtime`, `@deepseek-ai/cordis`).
- Keep compatibility with DSH `^0.4.0-rc.2`; the compatibility gate reads `engines.dsh`.

## Releases

Maintainers: bump `package.json` and `CHANGELOG.md`, commit, then create an annotated tag
(`git tag -a vX.Y.Z -m "vX.Y.Z"`) and push it. Do not move or recreate a published tag. Pushing a
`v*` tag runs the release workflow, which publishes to npm with provenance when the `NPM_TOKEN`
repository secret is set.

## License

By contributing you agree that your contributions are licensed under the MIT License (see
[LICENSE](./LICENSE)).
