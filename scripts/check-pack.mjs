#!/usr/bin/env node
// Inspect the tarball that `npm publish` would upload and fail when a file that the dsh bundle
// needs is missing, or when development-only files leak into the package.

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const README_FILES = ['README.md', 'README.zh.md']

const readmeAssets = [
  ...new Set(
    README_FILES.flatMap((readme) => {
      const markdown = readFileSync(readme, 'utf8')
      return [...markdown.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)]
        .map((match) => match[1].replace(/^\.\//, ''))
        .filter((target) => !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target))
    }),
  ),
]

const REQUIRED = [
  'package.json',
  'lib/index.js',
  'lib/client.js',
  'lib/types/index.d.ts',
  'lib/types/client/index.d.ts',
  'cordis.patch.yml',
  'locale/en.json',
  'locale/zh.json',
  'icon.svg',
  'CHANGELOG.md',
  'THIRD_PARTY_NOTICES.md',
]

const FORBIDDEN = [
  /^src\//,
  /^shared\//,
  /^scripts\//,
  /^assets\//,
  /^node_modules\//,
  /\.test\.ts$/,
  /^tsconfig/,
  /^vitest\.config/,
  /^tsdown\.config/,
  /^pnpm-lock\.yaml$/,
  /^\.github\//,
]

let output
try {
  output = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
} catch (error) {
  console.error('npm pack --dry-run failed')
  console.error(error.stderr?.toString() ?? error.message)
  process.exit(1)
}

let pack
try {
  pack = JSON.parse(output)[0]
} catch (error) {
  console.error('npm pack --dry-run did not produce valid JSON')
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}

if (!pack || !Array.isArray(pack.files)) {
  console.error('npm pack --dry-run did not return a package manifest')
  process.exit(1)
}

const files = new Set(pack.files.map((file) => file.path))

const missing = [...REQUIRED, ...readmeAssets].filter((path) => !files.has(path))
const leaked = pack.files
  .map((file) => file.path)
  .filter((path) => FORBIDDEN.some((re) => re.test(path)))

let failed = false

if (missing.length > 0) {
  failed = true
  console.error('Missing required files in the tarball:')
  for (const path of missing) console.error(`  - ${path}`)
}

if (leaked.length > 0) {
  failed = true
  console.error('Development-only files leaked into the tarball:')
  for (const path of leaked) console.error(`  - ${path}`)
}

if (failed) process.exit(1)

const size = pack.size
const sizeLabel =
  size >= 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(2)} MiB` : `${Math.ceil(size / 1024)} KiB`
console.log(`Tarball OK: ${files.size} files, ${sizeLabel}`)
