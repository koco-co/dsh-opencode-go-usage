/**
 * Unit tests for the non-secret tuning loader (env / ocgo-usage.json).
 * @module @koco-co/dsh-ocgo-usage/config.test
 */

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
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
  MIN_TIMEOUT_MS,
} from './config.ts'

const ENV_KEYS = [ENV_BASE_URL, ENV_CACHE_TTL, ENV_TIMEOUT_MS, 'DSH_HOME']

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

  it('returns defaults and never reads an API key from config or env', () => {
    const cfg = loadConfig()
    expect(cfg).toEqual({
      baseUrl: DEFAULT_BASE_URL,
      cacheTTL: DEFAULT_CACHE_TTL,
      timeoutMs: DEFAULT_TIMEOUT_MS,
    })
  })

  it('ignores legacy apiKey values in the config file', () => {
    writeFileSync(
      join(tmp, 'ocgo-usage.json'),
      JSON.stringify({ apiKey: 'oc_sk_legacy', baseUrl: 'https://file.example' }),
    )
    const cfg = loadConfig()
    expect(cfg.baseUrl).toBe('https://file.example')
    expect('apiKey' in cfg).toBe(false)
    expect(JSON.stringify(cfg)).not.toContain('oc_sk_legacy')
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
    expect(cfg.baseUrl).toBe(DEFAULT_BASE_URL)
  })

  it('clamps timeoutMs to the lower bound from file and env', () => {
    writeFileSync(join(tmp, 'ocgo-usage.json'), JSON.stringify({ timeoutMs: 0 }))
    expect(loadConfig().timeoutMs).toBe(MIN_TIMEOUT_MS)
    writeFileSync(join(tmp, 'ocgo-usage.json'), JSON.stringify({ timeoutMs: -250 }))
    expect(loadConfig().timeoutMs).toBe(MIN_TIMEOUT_MS)
    writeFileSync(join(tmp, 'ocgo-usage.json'), JSON.stringify({ timeoutMs: 500 }))
    expect(loadConfig().timeoutMs).toBe(MIN_TIMEOUT_MS)
    process.env[ENV_TIMEOUT_MS] = '0'
    expect(loadConfig().timeoutMs).toBe(MIN_TIMEOUT_MS)
    writeFileSync(join(tmp, 'ocgo-usage.json'), '{}')
    process.env[ENV_TIMEOUT_MS] = 'not-a-number'
    expect(loadConfig().timeoutMs).toBe(DEFAULT_TIMEOUT_MS)
  })
})
