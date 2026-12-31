/**
 * Configuration loader for @koco-co/dsh-ocgo-usage.
 *
 * The API key is resolved separately by the service from the credential DSH
 * stores for the opencode-go provider (see `./credentials.ts`). This module
 * only loads tuning options; base URL / cache TTL / timeout accept env
 * overrides: `OPENCODE_GO_BASE_URL`, `OPENCODE_GO_CACHE_TTL`,
 * `OPENCODE_GO_TIMEOUT_MS`, with `$DSH_HOME/ocgo-usage.json` as the fallback.
 * @module @koco-co/dsh-ocgo-usage/config
 */

import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { OcgoConfig } from './types.ts'

export const ENV_BASE_URL = 'OPENCODE_GO_BASE_URL'
export const ENV_CACHE_TTL = 'OPENCODE_GO_CACHE_TTL'
export const ENV_TIMEOUT_MS = 'OPENCODE_GO_TIMEOUT_MS'

export const DEFAULT_BASE_URL = 'https://opencode.ai'
export const DEFAULT_CACHE_TTL = 300
export const DEFAULT_TIMEOUT_MS = 10_000
export const MIN_CACHE_TTL = 60
export const MAX_CACHE_TTL = 3600
export const MIN_TIMEOUT_MS = 1000

/** Resolve the DSH home directory ($DSH_HOME or ~/.dsh). */
export function dshHome(): string {
  const explicit = process.env.DSH_HOME
  if (typeof explicit === 'string' && explicit.length > 0) return explicit
  return join(homedir(), '.dsh')
}

/** Resolved location of the plugin config file. */
export function configFilePath(): string {
  return join(dshHome(), 'ocgo-usage.json')
}

interface FileConfig {
  baseUrl?: unknown
  cacheTTL?: unknown
  timeoutMs?: unknown
}

/**
 * Load and merge config from file + env vars.
 * Returns a fully resolved OcgoConfig; never throws.
 */
export function loadConfig(): OcgoConfig {
  const fileConfig = readFileConfig()

  const baseUrl =
    pickString(process.env[ENV_BASE_URL], asString(fileConfig?.baseUrl)) || DEFAULT_BASE_URL

  const cacheTTL = clamp(
    pickNumber(process.env[ENV_CACHE_TTL], asNumber(fileConfig?.cacheTTL), DEFAULT_CACHE_TTL),
    MIN_CACHE_TTL,
    MAX_CACHE_TTL,
  )

  const timeoutMs = Math.max(
    MIN_TIMEOUT_MS,
    pickNumber(process.env[ENV_TIMEOUT_MS], asNumber(fileConfig?.timeoutMs), DEFAULT_TIMEOUT_MS),
  )

  return {
    baseUrl,
    cacheTTL,
    timeoutMs,
  }
}

function readFileConfig(): FileConfig | null {
  const path = configFilePath()
  if (!existsSync(path)) return null
  try {
    const raw = readFileSync(path, 'utf8')
    const parsed = JSON.parse(raw) as unknown
    if (parsed && typeof parsed === 'object') {
      return parsed as FileConfig
    }
    return null
  } catch {
    return null
  }
}

// --- helpers ---

function pickString(envVal: string | undefined, fileVal: string | undefined): string | undefined {
  if (envVal && envVal.length > 0) return envVal
  if (fileVal && fileVal.length > 0) return fileVal
  return undefined
}

function pickNumber(
  envVal: string | undefined,
  fileVal: number | undefined,
  fallback: number,
): number {
  const fromEnv = envVal ? Number.parseInt(envVal, 10) : NaN
  if (Number.isFinite(fromEnv)) return fromEnv
  if (fileVal !== undefined && Number.isFinite(fileVal)) return fileVal
  return fallback
}

function asString(v: unknown): string | undefined {
  return typeof v === 'string' && v.length > 0 ? v : undefined
}

function asNumber(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  if (typeof v === 'string') {
    const n = Number.parseInt(v, 10)
    if (Number.isFinite(n)) return n
  }
  return undefined
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}
