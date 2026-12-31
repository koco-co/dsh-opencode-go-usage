/**
 * Unit tests for the host plugin entry point.
 * @module @koco-co/dsh-ocgo-usage/index.test
 */

import type { Context } from '@deepseek-ai/cordis'
import { describe, expect, it, vi } from 'vitest'
import { apply, inject, name } from './index.ts'
import { OcgoUsageService } from './service.ts'

describe('plugin entry', () => {
  it('declares its name and required services', () => {
    expect(name).toBe('ocgo-usage')
    expect(inject).toEqual(['webServer', 'credentials'])
  })

  it('registers the usage service and routes, and disposes every route with the effect', () => {
    const routeDisposers = [vi.fn(), vi.fn()]
    let nextRoute = 0
    const register = vi.fn((_route: unknown) => routeDisposers[nextRoute++]!)
    let cleanup: (() => void) | void
    const provide = vi.fn(() => () => {})
    const effect = vi.fn((callback: () => (() => void) | void) => {
      cleanup = callback()
      return () => {}
    })
    const ctx = {
      reflect: { provide },
      effect,
      webServer: { register },
    } as unknown as Context

    apply(ctx)

    expect(provide.mock.calls[0]?.[1]).toBeInstanceOf(OcgoUsageService)
    expect(register).toHaveBeenCalledTimes(2)
    expect(register.mock.calls[0]?.[0]).toMatchObject({ kind: 'exact', path: '/api/ocgo-usage' })
    expect(register.mock.calls[1]?.[0]).toMatchObject({
      kind: 'exact',
      path: '/api/ocgo-usage/refresh',
    })
    expect(effect).toHaveBeenCalledWith(expect.any(Function), 'ocgo-usage: routes')
    cleanup?.()
    expect(routeDisposers[0]).toHaveBeenCalledTimes(1)
    expect(routeDisposers[1]).toHaveBeenCalledTimes(1)
  })

  it('forwards the enabled switch to the registered service', () => {
    const provide = vi.fn(() => () => {})
    const ctx = {
      reflect: { provide },
      effect: vi.fn(),
      webServer: { register: vi.fn() },
    } as unknown as Context
    apply(ctx, { enabled: false })
    const service = provide.mock.calls[0]?.[1] as OcgoUsageService
    expect(service.isEnabled()).toBe(false)
  })
})
