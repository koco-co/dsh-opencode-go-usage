/**
 * Unit tests for the cached usage service and its API-key resolution.
 * @module @koco-co/dsh-ocgo-usage/service.test
 */

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OcgoUsageService } from './service.ts'

/** A valid usage payload for the mocked fetch. */
function usageResponse(percent = 7): Response {
  return new Response(
    JSON.stringify({
      usage: {
        rolling: {
          status: 'ok',
          percent,
          resetsAt: new Date(Date.now() + 3_600_000).toISOString(),
        },
        weekly: {
          status: 'ok',
          percent: 2,
          resetsAt: new Date(Date.now() + 86_400_000).toISOString(),
        },
      },
    }),
    { status: 200 },
  )
}

/** The Authorization header of one mocked fetch call. */
function authOf(call: unknown[] | undefined): string | undefined {
  const init = call?.[1] as RequestInit | undefined
  return (init?.headers as Record<string, string> | undefined)?.Authorization
}

describe('OcgoUsageService', () => {
  let ctx: Context
  let tmp: string

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), 'dsh-ocgo-usage-svc-'))
    process.env.DSH_HOME = tmp
    ctx = new Context()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    delete process.env.DSH_HOME
    delete process.env.OPENCODE_GO_API_KEY
    rmSync(tmp, { recursive: true, force: true })
  })

  it('reads usage with the auto-resolved DSH key', async () => {
    const fetchMock = vi.fn(async () => usageResponse())
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'oc_sk_auto' })
    const view = await service.view()
    expect(view.error).toBeUndefined()
    expect(view.rolling?.percent).toBe(7)
    expect(view.weekly?.percent).toBe(2)
    expect(view.updatedAt).toBeTypeOf('number')
    expect(authOf(fetchMock.mock.calls[0])).toBe('Bearer oc_sk_auto')
  })

  it('prefers the manual override over the automatic key', async () => {
    writeFileSync(join(tmp, 'ocgo-usage.json'), JSON.stringify({ apiKey: 'oc_sk_manual' }))
    const fetchMock = vi.fn(async () => usageResponse())
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'oc_sk_auto' })
    await service.view()
    expect(authOf(fetchMock.mock.calls[0])).toBe('Bearer oc_sk_manual')
    const state = await service.keyState()
    expect(state).toMatchObject({ source: 'manual', manual: 'oc_sk_manual', auto: 'oc_sk_auto' })
  })

  it('reports noconfig without fetching when neither key exists', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => undefined })
    const view = await service.view()
    expect(view.error).toBe('noconfig')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('treats a rejecting key resolver as no key', async () => {
    const service = new OcgoUsageService(
      ctx,
      {},
      {
        resolveAutoKey: async () => {
          throw new Error('credentials unavailable')
        },
      },
    )
    const state = await service.keyState()
    expect(state.source).toBe('none')
  })

  it('deduplicates concurrent view() calls into one fetch', async () => {
    const fetchMock = vi.fn(async () => usageResponse())
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'k' })
    const [a, b] = await Promise.all([service.view(), service.view()])
    expect(a.rolling?.percent).toBe(7)
    expect(b.rolling?.percent).toBe(7)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('serves the cached view within the TTL without refetching', async () => {
    const fetchMock = vi.fn(async () => usageResponse())
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'k' })
    await service.view()
    await service.view()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('maps an HTTP failure to its code and enters a cooldown', async () => {
    const fetchMock = vi.fn(async () => new Response('boom', { status: 500 }))
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'k' })
    expect((await service.view()).error).toBe('http500')
    expect((await service.view()).error).toBe('http500')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('refresh() bypasses the cache window', async () => {
    const fetchMock = vi.fn(async () => usageResponse())
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'k' })
    await service.view()
    await service.refresh()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('invalidateCache() forces the next view to refetch', async () => {
    const fetchMock = vi.fn(async () => usageResponse())
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'k' })
    await service.view()
    service.invalidateCache()
    await service.view()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('validateApiKey() rejects an unauthorized key without writing config', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('no', { status: 401 })),
    )
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => undefined })
    await expect(service.validateApiKey('oc_sk_bad')).rejects.toMatchObject({
      code: 'unauthorized',
    })
    expect((await service.keyState()).source).toBe('none')
  })

  it('masks both key sources and never leaks the full key', async () => {
    writeFileSync(join(tmp, 'ocgo-usage.json'), JSON.stringify({ apiKey: 'oc_sk_manual_abcd' }))
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'oc_sk_auto_wxyz' })
    const masked = await service.maskedConfig()
    expect(masked.manual).toEqual({ set: true, tail: 'abcd' })
    expect(masked.auto).toEqual({ set: true, tail: 'wxyz' })
    expect(masked.source).toBe('manual')
    expect(JSON.stringify(masked)).not.toContain('oc_sk_manual_abcd')
    expect(JSON.stringify(masked)).not.toContain('oc_sk_auto_wxyz')
  })

  it('answers disabled when the plugin is switched off', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(
      ctx,
      { enabled: false },
      { resolveAutoKey: async () => 'k' },
    )
    expect((await service.view()).error).toBe('disabled')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
