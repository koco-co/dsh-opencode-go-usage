/**
 * Integration tests for the JSON usage routes over a real HTTP server.
 * @module @koco-co/dsh-ocgo-usage/routes.test
 */

import { createServer, type AddressInfo, type Server } from 'node:http'
import { afterEach, describe, expect, it } from 'vitest'
import { makeOcgoRoutes } from './routes.ts'
import type { OcgoUsageService } from './service.ts'

/** A minimal service double; routes only call these two methods. */
function fakeService(overrides: Partial<OcgoUsageService> = {}): OcgoUsageService {
  const base = {
    view: async () => ({ rolling: { kind: 'rolling', percent: 7, resetInSec: 60, status: 'ok' } }),
    refresh: async () => ({
      rolling: { kind: 'rolling', percent: 8, resetInSec: 60, status: 'ok' },
    }),
  }
  return { ...base, ...overrides } as unknown as OcgoUsageService
}

describe('makeOcgoRoutes', () => {
  let server: Server
  let baseUrl: string

  afterEach(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()))
  })

  async function start(service: OcgoUsageService): Promise<void> {
    const routes = makeOcgoRoutes(service)
    server = createServer((req, res) => {
      const path = new URL(req.url ?? '/', 'http://127.0.0.1').pathname
      const route = routes.find((r) => r.kind === 'exact' && r.path === path)
      if (route === undefined) {
        res.writeHead(404)
        res.end()
        return
      }
      route.handler(req, res)
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  }

  it('serves the usage view and the refresh view', async () => {
    await start(fakeService())
    expect(await (await fetch(`${baseUrl}/api/ocgo-usage`)).json()).toMatchObject({
      rolling: { percent: 7 },
    })
    expect(await (await fetch(`${baseUrl}/api/ocgo-usage/refresh`)).json()).toMatchObject({
      rolling: { percent: 8 },
    })
  })

  it('no longer exposes an in-plugin config write endpoint', async () => {
    await start(fakeService())
    const response = await fetch(`${baseUrl}/api/ocgo-usage/config`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ apiKey: 'oc_sk_valid' }),
    })
    expect(response.status).toBe(404)
  })

  it('answers 405 for an unsupported method', async () => {
    await start(fakeService())
    const response = await fetch(`${baseUrl}/api/ocgo-usage`, { method: 'POST' })
    expect(response.status).toBe(405)
  })

  const failures: Array<[string, unknown, string]> = [
    ['an Error', new Error('service exploded'), 'service exploded'],
    ['a non-Error throw', 'service exploded', 'service exploded'],
  ]
  it.each(failures)(
    'answers 500 when the service rejects with %s',
    async (_label, thrown, message) => {
      await start(
        fakeService({
          view: async () => {
            throw thrown
          },
        }),
      )
      const response = await fetch(`${baseUrl}/api/ocgo-usage`)
      expect(response.status).toBe(500)
      expect(await response.json()).toEqual({ ok: false, error: message })
    },
  )
})
