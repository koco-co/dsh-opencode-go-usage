import { afterEach, describe, expect, it, vi } from 'vitest'
import { ocgoApi, OcgoRequestError } from './api.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ocgoApi', () => {
  it('reads the view and refresh endpoints from the plugin host routes', async () => {
    const view = {
      updatedAt: 1,
      rolling: { kind: 'rolling', percent: 10, resetInSec: 60, status: 'ok' },
    }
    const refresh = { ...view, updatedAt: 2 }
    const fetchMock = vi.fn(
      async (path: string) =>
        new Response(JSON.stringify(path.endsWith('/refresh') ? refresh : view), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(ocgoApi.view()).resolves.toEqual(view)
    await expect(ocgoApi.refresh()).resolves.toEqual(refresh)
    expect(fetchMock.mock.calls.map(([path]) => path)).toEqual([
      '/api/ocgo-usage',
      '/api/ocgo-usage/refresh',
    ])
  })

  it('classifies non-2xx responses by HTTP status and keeps the JSON message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response(JSON.stringify({ message: 'Host exploded' }), { status: 503 }),
      ),
    )
    const error = await ocgoApi.view().catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(OcgoRequestError)
    expect((error as OcgoRequestError).code).toBe('http503')
    expect((error as OcgoRequestError).message).toBe('Host exploded')
  })

  it('falls back to body.error and then to a status message for non-JSON bodies', async () => {
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify({ error: 'upstream-unavailable' }), { status: 502 }),
    )
    vi.stubGlobal('fetch', fetchMock)
    await expect(ocgoApi.view()).rejects.toMatchObject({
      code: 'http502',
      message: 'upstream-unavailable',
    })

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<html>not json</html>', { status: 500 })),
    )
    const error = await ocgoApi.refresh().catch((caught: unknown) => caught)
    expect((error as OcgoRequestError).code).toBe('http500')
    expect((error as OcgoRequestError).message).toBe(
      'ocgo-usage /api/ocgo-usage/refresh failed: 500',
    )
  })

  it('marks a malformed success body as invalid', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('not json', { status: 200 })),
    )
    const error = await ocgoApi.view().catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(OcgoRequestError)
    expect((error as OcgoRequestError).code).toBe('invalid')
  })

  it('leaves network rejections to the caller as native errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    await expect(ocgoApi.view()).rejects.toBeInstanceOf(TypeError)
  })
})
