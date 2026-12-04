/**
 * Integration tests for the JSON usage routes over a real HTTP server.
 * @module @koco-co/dsh-ocgo-usage/routes.test
 */

import { createServer, type AddressInfo, type Server } from 'node:http'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UsageError } from './api.ts'
import { makeOcgoRoutes } from './routes.ts'
import type { OcgoUsageService } from './service.ts'

/** A minimal service double; routes only call these five methods. */
function fakeService(overrides: Partial<OcgoUsageService> = {}): OcgoUsageService {
  const base = {
    view: async () => ({ rolling: { kind: 'rolling', percent: 7, resetInSec: 60, status: 'ok' } }),
    refresh: async () => ({
      rolling: { kind: 'rolling', percent: 8, resetInSec: 60, status: 'ok' },
    }),
    maskedConfig: async () => ({
      manual: { set: false, tail: '' },
      auto: { set: true, tail: 'abcd' },
      source: 'auto',
    }),
    validateApiKey: vi.fn(async () => undefined),
    invalidateCache: vi.fn(),
  }
  return { ...base, ...overrides } as unknown as OcgoUsageService
}

describe('makeOcgoRoutes', () => {
  let server: Server
  let baseUrl: string
  let tmp: string

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'dsh-ocgo-routes-'))
    process.env.DSH_HOME = tmp
  })

  afterEach(async () => {
    delete process.env.DSH_HOME
    rmSync(tmp, { recursive: true, force: true })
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

  it('validates a manual key before writing it', async () => {
    const service = fakeService()
    await start(service)
    const response = await fetch(`${baseUrl}/api/ocgo-usage/config`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ apiKey: 'oc_sk_valid' }),
    })
    expect(response.status).toBe(200)
    expect(service.validateApiKey).toHaveBeenCalledWith('oc_sk_valid')
    expect(service.invalidateCache).toHaveBeenCalled()
    expect(JSON.parse(readFileSync(join(tmp, 'ocgo-usage.json'), 'utf8'))).toMatchObject({
      apiKey: 'oc_sk_valid',
    })
  })

  it('rejects a key the provider refuses and writes nothing', async () => {
    const service = fakeService({
      validateApiKey: vi.fn(async () => {
        throw new UsageError('API key was rejected (HTTP 401)', 'unauthorized')
      }),
    })
    await start(service)
    const response = await fetch(`${baseUrl}/api/ocgo-usage/config`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ apiKey: 'oc_sk_bad' }),
    })
    expect(response.status).toBe(400)
    expect(await response.json()).toMatchObject({ error: 'unauthorized' })
    expect(service.invalidateCache).not.toHaveBeenCalled()
    expect(() => readFileSync(join(tmp, 'ocgo-usage.json'), 'utf8')).toThrow(/ENOENT/)
  })

  it('clears the manual key with null', async () => {
    const service = fakeService()
    await start(service)
    const response = await fetch(`${baseUrl}/api/ocgo-usage/config`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ apiKey: null }),
    })
    expect(response.status).toBe(200)
    expect(service.validateApiKey).not.toHaveBeenCalled()
    expect(service.invalidateCache).toHaveBeenCalled()
  })

  it('requires an application/json POST body', async () => {
    await start(fakeService())
    const response = await fetch(`${baseUrl}/api/ocgo-usage/config`, {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: '{"apiKey":"x"}',
    })
    expect(response.status).toBe(415)
  })

  it('answers 405 for an unsupported method', async () => {
    await start(fakeService())
    const response = await fetch(`${baseUrl}/api/ocgo-usage`, { method: 'POST' })
    expect(response.status).toBe(405)
  })
})
