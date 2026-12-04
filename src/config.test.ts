/**
 * Unit tests for the configuration loader and manual-key writer.
 * @module @koco-co/dsh-ocgo-usage/config.test
 */

import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_BASE_URL,
  DEFAULT_CACHE_TTL,
  DEFAULT_TIMEOUT_MS,
  ENV_BASE_URL,
  ENV_CACHE_TTL,
  ENV_TIMEOUT_MS,
  loadConfig,
  maskSecret,
  writeConfigFile,
} from './config.ts'

const ENV_KEYS = [ENV_BASE_URL, ENV_CACHE_TTL, ENV_TIMEOUT_MS, 'DSH_HOME', 'OPENCODE_GO_API_KEY']

/** Clear every env var the config reads, remembering the previous values. */
function clearEnv(): Record<string, string | undefined> {
  const saved: Record<string, string | undefined> = {}
  for (const key of ENV_KEYS) {
    saved[key] = process.env[key]
    delete process.env[key]
  }
  return saved
}

function restoreEnv(saved: Record<string, string | undefined>): void {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key]
    else process.env[key] = saved[key]
  }
}

describe('loadConfig', () => {
  let savedEnv: Record<string, string | undefined>
  let tmp: string

  beforeEach(() => {
    savedEnv = clearEnv()
    tmp = mkdtempSync(join(tmpdir(), 'dsh-ocgo-usage-config-'))
    process.env.DSH_HOME = tmp
  })

  afterEach(() => {
    restoreEnv(savedEnv)
    rmSync(tmp, { recursive: true, force: true })
  })

  it('returns defaults when nothing is configured', () => {
    const cfg = loadConfig()
    expect(cfg.apiKey).toBeUndefined()
    expect(cfg.baseUrl).toBe(DEFAULT_BASE_URL)
    expect(cfg.cacheTTL).toBe(DEFAULT_CACHE_TTL)
    expect(cfg.timeoutMs).toBe(DEFAULT_TIMEOUT_MS)
  })

  it('reads the manual apiKey from the config file only (never from env)', () => {
    writeFileSync(join(tmp, 'ocgo-usage.json'), JSON.stringify({ apiKey: '  oc_sk_file  ' }))
    process.env.OPENCODE_GO_API_KEY = 'oc_sk_env'
    expect(loadConfig().apiKey).toBe('oc_sk_file')
  })

  it('lets env override baseUrl/cacheTTL/timeoutMs', () => {
    writeFileSync(
      join(tmp, 'ocgo-usage.json'),
      JSON.stringify({
        baseUrl: 'https://file.example',
        cacheTTL: 120,
        timeoutMs: 5000,
      }),
    )
    process.env[ENV_BASE_URL] = 'https://env.example'
    process.env[ENV_CACHE_TTL] = '600'
    process.env[ENV_TIMEOUT_MS] = '2000'
    const cfg = loadConfig()
    expect(cfg.baseUrl).toBe('https://env.example')
    expect(cfg.cacheTTL).toBe(600)
    expect(cfg.timeoutMs).toBe(2000)
  })

  it('clamps cacheTTL and tolerates a broken config file', () => {
    writeFileSync(join(tmp, 'ocgo-usage.json'), JSON.stringify({ cacheTTL: 9999 }))
    expect(loadConfig().cacheTTL).toBe(3600)
    writeFileSync(join(tmp, 'ocgo-usage.json'), '{not json')
    const cfg = loadConfig()
    expect(cfg.apiKey).toBeUndefined()
    expect(cfg.baseUrl).toBe(DEFAULT_BASE_URL)
  })
})

describe('maskSecret', () => {
  it('exposes only the last four characters', () => {
    expect(maskSecret(undefined)).toEqual({ set: false, tail: '' })
    expect(maskSecret('')).toEqual({ set: false, tail: '' })
    expect(maskSecret('abcd')).toEqual({ set: true, tail: 'abcd' })
    expect(maskSecret('oc_sk_1234567890abcd')).toEqual({ set: true, tail: 'abcd' })
  })
})

describe('writeConfigFile', () => {
  let savedEnv: Record<string, string | undefined>
  let tmp: string

  beforeEach(() => {
    savedEnv = clearEnv()
    tmp = mkdtempSync(join(tmpdir(), 'dsh-ocgo-usage-write-'))
    process.env.DSH_HOME = tmp
  })

  afterEach(() => {
    restoreEnv(savedEnv)
    rmSync(tmp, { recursive: true, force: true })
  })

  it('writes the manual key with mode 0600 and returns only the mask', () => {
    const masked = writeConfigFile({ apiKey: 'oc_sk_new_secret_abcd' })
    expect(masked).toEqual({ set: true, tail: 'abcd' })
    expect(loadConfig().apiKey).toBe('oc_sk_new_secret_abcd')
    const raw = readFileSync(join(tmp, 'ocgo-usage.json'), 'utf8')
    expect(raw).toContain('oc_sk_new_secret_abcd')
    expect(statSync(join(tmp, 'ocgo-usage.json')).mode & 0o777).toBe(0o600)
  })

  it('preserves baseUrl/cacheTTL and drops legacy cookie/workspaceID', () => {
    writeFileSync(
      join(tmp, 'ocgo-usage.json'),
      JSON.stringify({
        apiKey: 'oc_sk_old',
        cookie: 'auth=legacy; oc_locale=en',
        workspaceID: 'wrk_legacy',
        baseUrl: 'https://example.com',
        cacheTTL: 120,
      }),
    )
    writeConfigFile({ apiKey: 'oc_sk_newer' })
    const raw = JSON.parse(readFileSync(join(tmp, 'ocgo-usage.json'), 'utf8')) as Record<
      string,
      unknown
    >
    expect(raw.apiKey).toBe('oc_sk_newer')
    expect(raw.baseUrl).toBe('https://example.com')
    expect(raw.cacheTTL).toBe(120)
    expect(raw.cookie).toBeUndefined()
    expect(raw.workspaceID).toBeUndefined()
  })

  it('clears the override when passed null or an empty string', () => {
    writeConfigFile({ apiKey: 'oc_sk_manual' })
    expect(writeConfigFile({ apiKey: null })).toEqual({ set: false, tail: '' })
    expect(loadConfig().apiKey).toBeUndefined()
    writeConfigFile({ apiKey: 'oc_sk_again' })
    writeConfigFile({ apiKey: '   ' })
    expect(loadConfig().apiKey).toBeUndefined()
  })

  it('leaves fields absent from the write untouched', () => {
    writeFileSync(
      join(tmp, 'ocgo-usage.json'),
      JSON.stringify({
        apiKey: 'oc_sk_keep',
        baseUrl: 'https://keep.example',
      }),
    )
    writeConfigFile({})
    const raw = JSON.parse(readFileSync(join(tmp, 'ocgo-usage.json'), 'utf8')) as Record<
      string,
      unknown
    >
    expect(raw.apiKey).toBe('oc_sk_keep')
    expect(raw.baseUrl).toBe('https://keep.example')
  })
})
