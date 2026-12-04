/**
 * Configuration loader for @koco-co/dsh-ocgo-usage
 *
 * Priority for the API key: manual override in `$DSH_HOME/ocgo-usage.json` >
 * the DSH-stored `OPENCODE_GO_API_KEY` credential (resolved by the service,
 * not this module). Base URL / cache TTL / timeout accept env overrides:
 * `OPENCODE_GO_BASE_URL`, `OPENCODE_GO_CACHE_TTL`, `OPENCODE_GO_TIMEOUT_MS`.
 *
 * The API key is NEVER logged. The browser config editor reads only a masked
 * tail and writes the manual override back through {@link writeConfigFile}.
 * @module @koco-co/dsh-ocgo-usage/config
 */

import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { MaskedSecret, OcgoConfig } from './types.ts'

export const ENV_BASE_URL = 'OPENCODE_GO_BASE_URL'
export const ENV_CACHE_TTL = 'OPENCODE_GO_CACHE_TTL'
export const ENV_TIMEOUT_MS = 'OPENCODE_GO_TIMEOUT_MS'

export const DEFAULT_BASE_URL = 'https://opencode.ai'
export const DEFAULT_CACHE_TTL = 300
export const DEFAULT_TIMEOUT_MS = 10_000
export const MIN_CACHE_TTL = 60
export const MAX_CACHE_TTL = 3600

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
  apiKey?: unknown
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

  // Manual API key override: config file only. The automatic key is resolved
  // separately from DSH credentials by the service.
  const apiKey = asString(fileConfig?.apiKey)?.trim()

  const baseUrl =
    pickString(process.env[ENV_BASE_URL], asString(fileConfig?.baseUrl)) || DEFAULT_BASE_URL

  const cacheTTL = clamp(
    pickNumber(process.env[ENV_CACHE_TTL], asNumber(fileConfig?.cacheTTL), DEFAULT_CACHE_TTL),
    MIN_CACHE_TTL,
    MAX_CACHE_TTL,
  )

  const timeoutMs = Math.max(
    0,
    pickNumber(process.env[ENV_TIMEOUT_MS], asNumber(fileConfig?.timeoutMs), DEFAULT_TIMEOUT_MS),
  )

  return {
    ...(apiKey !== undefined ? { apiKey } : {}),
    baseUrl,
    cacheTTL,
    timeoutMs,
  }
}

/** Mask the last 4 characters of a secret for the browser (full value when ≤ 4 chars). */
export function maskSecret(value: string | undefined): MaskedSecret {
  if (value === undefined || value.length === 0) return { set: false, tail: '' }
  return { set: true, tail: value.length <= 4 ? value : value.slice(-4) }
}

/**
 * Write the manual API key into the config file (preserving baseUrl/ttl
 * fields), chmod 600, and return the masked manual field. Pass `null` or an
 * empty string to clear the override. Legacy cookie/workspaceID keys are
 * dropped. Never throws: a failed write returns the current masked state.
 */
export function writeConfigFile(partial: { apiKey?: string | null }): MaskedSecret {
  const file = readFileConfig() ?? {}
  const next: Record<string, unknown> = { ...file }
  delete next.cookie
  delete next.workspaceID
  if (partial.apiKey !== undefined) {
    const value = typeof partial.apiKey === 'string' ? partial.apiKey.trim() : ''
    if (value.length > 0) next.apiKey = value
    else delete next.apiKey
  }
  const path = configFilePath()
  try {
    writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 })
    chmodSync(path, 0o600)
  } catch {
    // Fall back to the current effective value rather than throwing to the
    // browser with a partial write.
    return maskSecret(loadConfig().apiKey)
  }
  return maskSecret(asString(next.apiKey)?.trim())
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
