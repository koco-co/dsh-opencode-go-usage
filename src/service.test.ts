/**
 * Unit tests for the cached usage service and its DSH credential resolution.
 * @module @koco-co/dsh-ocgo-usage/service.test
 */

import { Context } from '@deepseek-ai/cordis'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FAILURE_COOLDOWN_MS, OcgoUsageService } from './service.ts'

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

  beforeEach(() => {
    ctx = new Context()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('reads usage with the DSH-resolved opencode-go key', async () => {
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

  it('reports noconfig without fetching when no DSH credential exists', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => undefined })
    const view = await service.view()
    expect(view.error).toBe('noconfig')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('treats a blank key and a rejecting resolver as noconfig', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const blank = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => '   ' })
    expect((await blank.view()).error).toBe('noconfig')
    const rejectingCtx = new Context()
    const rejecting = new OcgoUsageService(
      rejectingCtx,
      {},
      {
        resolveAutoKey: async () => {
          throw new Error('credentials unavailable')
        },
      },
    )
    expect((await rejecting.view()).error).toBe('noconfig')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('maps a rejected upstream key to unauthorized and exposes a safe message', async () => {
    const fetchMock = vi.fn(async () => new Response('no', { status: 401 }))
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'k' })
    const view = await service.view()
    expect(view.error).toBe('unauthorized')
    expect(view.message).toContain('HTTP 401')
    expect(fetchMock).toHaveBeenCalledTimes(1)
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

  it('puts a failed refresh into cooldown and serves that failure to view()', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-04T00:00:00.000Z'))
    const fetchMock = vi.fn(async () => new Response('boom', { status: 500 }))
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'k' })
    expect((await service.refresh()).error).toBe('http500')
    expect((await service.view()).error).toBe('http500')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    vi.setSystemTime(Date.now() + FAILURE_COOLDOWN_MS)
    expect((await service.view()).error).toBe('http500')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('clears a failure cooldown after a successful refresh', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-04T00:00:00.000Z'))
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('boom', { status: 500 }))
      .mockResolvedValueOnce(usageResponse())
      .mockResolvedValueOnce(usageResponse(9))
    vi.stubGlobal('fetch', fetchMock)
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'k' })
    expect((await service.refresh()).error).toBe('http500')
    expect((await service.refresh()).error).toBeUndefined()
    vi.setSystemTime(Date.now() + 301_000)
    const view = await service.view()
    expect(view.error).toBeUndefined()
    expect(view.rolling?.percent).toBe(9)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it.each([
    ['an Error', new Error('payload exploded'), 'payload exploded'],
    ['a non-Error throw', 'payload exploded', 'payload exploded'],
  ])('maps %s to a fetch failure with its message', async (_label, thrown, message) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          get usage() {
            throw thrown
          },
        }),
      })),
    )
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'k' })
    expect(await service.view()).toMatchObject({ error: 'fetch', message })
  })

  it('no longer exposes the legacy manual-key surface', () => {
    const service = new OcgoUsageService(ctx, {}, { resolveAutoKey: async () => 'k' })
    expect('validateApiKey' in service).toBe(false)
    expect('maskedConfig' in service).toBe(false)
    expect('invalidateCache' in service).toBe(false)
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
    expect((await service.refresh()).error).toBe('disabled')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('reports whether the service is enabled', () => {
    const enabled = new OcgoUsageService(new Context(), {}, { resolveAutoKey: async () => 'k' })
    const disabled = new OcgoUsageService(
      new Context(),
      { enabled: false },
      { resolveAutoKey: async () => 'k' },
    )
    expect(enabled.isEnabled()).toBe(true)
    expect(disabled.isEnabled()).toBe(false)
  })
})
