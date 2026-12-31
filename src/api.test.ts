/**
 * Unit tests for the API-key usage fetch and payload normalization.
 * @module @koco-co/dsh-ocgo-usage/api.test
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchViaApiKey, fromUsagePayload, UsageError, USAGE_PATH } from './api.ts'
import type { OcgoConfig } from './types.ts'

/** Minimal config for the HTTP tests. */
const CFG: OcgoConfig = {
  baseUrl: 'https://opencode.ai',
  cacheTTL: 300,
  timeoutMs: 1000,
}

/** Fixed "now" for deterministic reset countdowns. */
const NOW = Date.parse('2026-12-04T00:00:00.000Z')

/** Full usage payload as documented by the endpoint. */
const PAYLOAD = {
  usage: {
    rolling: { status: 'ok', percent: 7, resetsAt: '2026-12-04T01:00:00.000Z' },
    weekly: { status: 'ok', percent: 2, resetsAt: '2026-12-07T00:00:00.000Z' },
    monthly: { status: 'ok', percent: 1, resetsAt: '2027-01-04T00:00:00.000Z' },
  },
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('fromUsagePayload', () => {
  it('maps all three windows, floors percent, and derives reset seconds', () => {
    const parsed = fromUsagePayload(PAYLOAD, NOW)
    expect(parsed.rolling).toEqual({ kind: 'rolling', percent: 7, resetInSec: 3600, status: 'ok' })
    expect(parsed.weekly).toEqual({
      kind: 'weekly',
      percent: 2,
      resetInSec: 3 * 86400,
      status: 'ok',
    })
    expect(parsed.monthly).toEqual({
      kind: 'monthly',
      percent: 1,
      resetInSec: 31 * 86400,
      status: 'ok',
    })
  })

  it('floors fractional percentages', () => {
    const parsed = fromUsagePayload(
      {
        usage: { rolling: { percent: 7.9, resetsAt: '2026-12-04T00:00:30.000Z' } },
      },
      NOW,
    )
    expect(parsed.rolling?.percent).toBe(7)
    expect(parsed.rolling?.resetInSec).toBe(30)
  })

  it('marks a window at 100% as rate-limited and clamps out-of-range values', () => {
    const parsed = fromUsagePayload(
      {
        usage: {
          rolling: { percent: 150 },
          weekly: { percent: -5 },
        },
      },
      NOW,
    )
    expect(parsed.rolling).toMatchObject({ percent: 100, status: 'rate-limited', resetInSec: 0 })
    expect(parsed.weekly).toMatchObject({ percent: 0, status: 'ok' })
    expect(parsed.monthly).toBeUndefined()
  })

  it('returns 0 reset seconds for a missing or unparseable resetsAt', () => {
    const parsed = fromUsagePayload(
      { usage: { weekly: { percent: 3, resetsAt: 'not-a-date' } } },
      NOW,
    )
    expect(parsed.weekly?.resetInSec).toBe(0)
  })

  it('omits windows that are absent or unreadable', () => {
    const parsed = fromUsagePayload(
      {
        usage: { rolling: null, weekly: { percent: 'x' }, monthly: { percent: 4 } },
      },
      NOW,
    )
    expect(parsed.rolling).toBeUndefined()
    expect(parsed.weekly).toBeUndefined()
    expect(parsed.monthly?.percent).toBe(4)
  })

  it('rejects a payload without a usage object or without any window', () => {
    expect(() => fromUsagePayload({}, NOW)).toThrowError(/missing `usage`/)
    expect(() => fromUsagePayload({ usage: {} }, NOW)).toThrowError(/no readable windows/)
  })
})

describe('fetchViaApiKey', () => {
  it('GETs the usage path with a Bearer key and parses the response', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(PAYLOAD), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const parsed = await fetchViaApiKey('oc_sk_test', CFG, NOW)
    expect(parsed.rolling?.percent).toBe(7)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(`https://opencode.ai${USAGE_PATH}`)
    expect(init.method).toBe('GET')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer oc_sk_test')
  })

  it('maps 401/403 to unauthorized without leaking the key', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('no', { status: 401 })),
    )
    const error = await fetchViaApiKey('oc_sk_secret_value', CFG, NOW).catch((e: unknown) => e)
    expect(error).toMatchObject({ code: 'unauthorized' })
    expect((error as Error).message).not.toContain('oc_sk_secret_value')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('no', { status: 403 })),
    )
    await expect(fetchViaApiKey('k', CFG, NOW)).rejects.toMatchObject({ code: 'unauthorized' })
  })

  it('maps 429 to ratelimited and other statuses to http<code>', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('no', { status: 429 })),
    )
    await expect(fetchViaApiKey('k', CFG, NOW)).rejects.toMatchObject({ code: 'ratelimited' })
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('no', { status: 503 })),
    )
    await expect(fetchViaApiKey('k', CFG, NOW)).rejects.toMatchObject({ code: 'http503' })
  })

  it('rejects invalid JSON from a 200 response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<html>', { status: 200 })),
    )
    const error = await fetchViaApiKey('k', CFG, NOW).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(UsageError)
    expect(error).toMatchObject({ code: 'invalid' })
    expect((error as UsageError).cause).toBeInstanceOf(SyntaxError)
  })

  it('maps 404 to notfound with the sanitized endpoint', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('no', { status: 404 })),
    )
    const error = await fetchViaApiKey('k', CFG, NOW).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(UsageError)
    expect(error).toMatchObject({ code: 'notfound' })
    expect((error as Error).message).toContain('HTTP 404 for https://opencode.ai/zen/go/v1/usage')
  })

  it('maps an aborted request to timeout and preserves the abort cause', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted', 'AbortError'))
          })
        }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const pending = fetchViaApiKey('k', { ...CFG, timeoutMs: 25 }, NOW).catch((e: unknown) => e)
    await vi.advanceTimersByTimeAsync(25)
    const error = await pending
    expect(error).toBeInstanceOf(UsageError)
    expect(error).toMatchObject({ code: 'timeout', message: 'Request timed out after 25ms' })
    expect((error as UsageError).cause).toMatchObject({ name: 'AbortError' })
    expect((fetchMock.mock.calls[0]?.[1] as RequestInit | undefined)?.signal?.aborted).toBe(true)
  })

  it('maps a network failure to fetch and preserves its cause', async () => {
    const networkError = new TypeError('fetch failed')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw networkError
      }),
    )
    const error = await fetchViaApiKey('k', CFG, NOW).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(UsageError)
    expect(error).toMatchObject({ code: 'fetch', message: 'fetch failed' })
    expect((error as UsageError).cause).toBe(networkError)
  })

  it('stringifies a non-Error rejection and keeps it as cause', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject('offline')),
    )
    const error = await fetchViaApiKey('k', CFG, NOW).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(UsageError)
    expect(error).toMatchObject({ code: 'fetch', message: 'offline' })
    expect((error as UsageError).cause).toBe('offline')
  })

  it('reports an invalid base URL as a fetch failure', async () => {
    const error = await fetchViaApiKey('k', { ...CFG, baseUrl: '://invalid' }, NOW).catch(
      (e: unknown) => e,
    )
    expect(error).toBeInstanceOf(UsageError)
    expect(error).toMatchObject({ code: 'fetch' })
    expect((error as UsageError).cause).toBeInstanceOf(TypeError)
  })

  it('fails fast with noconfig when no key is resolved', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    await expect(fetchViaApiKey('', CFG, NOW)).rejects.toMatchObject({ code: 'noconfig' })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
