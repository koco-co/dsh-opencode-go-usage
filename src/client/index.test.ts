/**
 * Unit tests for the client entry's slot injection and provider fallbacks.
 * @module @koco-co/dsh-ocgo-usage/client/index.test
 */

import type { Context as ClientContext } from '@deepseek-ai/cordis'
import { describe, expect, it, vi } from 'vitest'
import { apply, inject, type OcgoInjected } from './index.ts'
import { OcgoDockEntry } from './OcgoDockEntry.tsx'
import { en, zh } from './locales.ts'

interface RegisteredSlot {
  name: string
  id: string
  order: number
  locale: string
  inject: (sessionId: string) => OcgoInjected
}

interface Binding {
  session: {
    projections: {
      faceOf: (name: string) => { getSnapshot: () => unknown }
    }
  }
}

/** Mount `apply` against a fake Cordis scope and expose the captured slot. */
function createHarness(directoryFor: (sessionId: string) => unknown = () => undefined) {
  let slotOptions: RegisteredSlot | undefined
  let slotComponent: unknown
  const slotDispose = vi.fn()
  const slots = {
    register: vi.fn((options: RegisteredSlot, component: unknown) => {
      slotOptions = options
      slotComponent = component
      return slotDispose
    }),
  }

  let binding: Binding | undefined
  let settingsNavigation: { open: (input: { section: string }) => void } | undefined
  const get = vi.fn((name: string) => {
    if (name === 'settingsNavigation') return settingsNavigation
    return undefined
  })

  const scope = {
    slots,
    effect: vi.fn((callback: () => (() => void) | void) => callback()),
    modelDirectories: { directoryFor: vi.fn(directoryFor) },
    sessions: { binding: vi.fn((_sessionId: string) => binding) },
    get,
  }

  const localeDispose = vi.fn()
  const locale = { register: vi.fn((_ns: string, _dicts: unknown) => localeDispose) }
  const ctx = {
    locale,
    effect: vi.fn((callback: () => () => void) => callback()),
    inject: vi.fn((_deps: readonly string[], callback: (scoped: ClientContext) => void) =>
      callback(scope as unknown as ClientContext),
    ),
  }

  apply(ctx as unknown as ClientContext)
  if (slotOptions === undefined) throw new Error('slot was not registered')

  return {
    ctx,
    locale,
    scope,
    slots,
    slotOptions,
    slotComponent,
    slotDispose,
    setBinding: (next: Binding | undefined) => {
      binding = next
    },
    setSettingsNavigation: (next: typeof settingsNavigation) => {
      settingsNavigation = next
    },
  }
}

describe('client apply', () => {
  it('registers both dictionaries and the composer slot entry', () => {
    const h = createHarness()
    expect(inject).toEqual(['slots', 'locale', 'sessions', 'modelDirectories'])
    expect(h.locale.register).toHaveBeenCalledWith('ocgo', { zh, en })
    expect(h.ctx.inject).toHaveBeenCalledWith(
      ['slots', 'conversation', 'sessions', 'modelDirectories'],
      expect.any(Function),
    )
    expect(h.slotOptions).toMatchObject({
      name: 'conversation.input.right',
      id: 'ocgo-usage',
      order: 110,
      locale: 'ocgo',
    })
    expect(h.slotComponent).toBe(OcgoDockEntry)
    expect(h.slots.register).toHaveBeenCalledTimes(1)
  })

  it('reads and subscribes to the composer model directory when present', () => {
    const unsub = vi.fn()
    let current: { provider: string } | null = { provider: 'opencode-go' }
    const directory = {
      load: vi.fn(async () => {}),
      store: {
        getSnapshot: vi.fn(() => ({ current })),
        subscribe: vi.fn(() => unsub),
      },
    }
    const h = createHarness(() => directory)

    const injected = h.slotOptions.inject('session-1')

    expect(h.scope.modelDirectories.directoryFor).toHaveBeenCalledWith('session-1')
    expect(directory.load).toHaveBeenCalledTimes(1)
    expect(injected.dockSessionId).toBe('session-1')
    expect(injected.provider()).toBe('opencode-go')
    current = { provider: 'deepseek-official' }
    expect(injected.provider()).toBe('deepseek-official')
    const listener = vi.fn()
    expect(injected.subscribeProvider(listener)).toBe(unsub)
    expect(directory.store.subscribe).toHaveBeenCalledWith(listener)
  })

  it('falls back to the session projection when the directory has no current model', () => {
    const directory = {
      load: vi.fn(async () => {}),
      store: {
        getSnapshot: vi.fn(() => ({ current: null })),
        subscribe: vi.fn(() => vi.fn()),
      },
    }
    const faceOf = vi.fn(() => ({
      getSnapshot: () => ({ next: { provider: 'opencode-go/deepseek' } }),
    }))
    const h = createHarness(() => directory)
    h.setBinding({ session: { projections: { faceOf } } })

    const injected = h.slotOptions.inject('session-2')

    expect(injected.provider()).toBe('opencode-go/deepseek')
    expect(faceOf).toHaveBeenCalledWith('modelSelection')
  })

  it('keeps working when directory.load() rejects and still falls back to the projection', async () => {
    const directory = {
      load: vi.fn(() => Promise.reject(new Error('catalog unavailable'))),
      store: {
        getSnapshot: vi.fn(() => ({ current: null })),
        subscribe: vi.fn(() => vi.fn()),
      },
    }
    const unsub = vi.fn()
    const faceOf = vi.fn(() => ({
      getSnapshot: () => ({ next: { provider: 'opencode-go' } }),
    }))
    const h = createHarness(() => directory)
    h.setBinding({ session: { projections: { faceOf } } })
    h.scope.modelDirectories.directoryFor.mockReturnValue(directory)
    directory.store.subscribe.mockReturnValue(unsub)

    const injected = h.slotOptions.inject('session-3')
    await Promise.resolve()

    expect(injected.provider()).toBe('opencode-go')
    expect(injected.subscribeProvider(vi.fn())).toBe(unsub)
  })

  it('falls back to the projection and a no-op subscription when directoryFor() throws', () => {
    const faceOf = vi.fn(() => ({
      getSnapshot: () => ({ next: { provider: 'opencode-go' } }),
    }))
    const h = createHarness(() => {
      throw new Error('unknown session')
    })
    h.setBinding({ session: { projections: { faceOf } } })

    const injected = h.slotOptions.inject('session-4')

    expect(injected.provider()).toBe('opencode-go')
    const listener = vi.fn()
    const dispose = injected.subscribeProvider(listener)
    expect(typeof dispose).toBe('function')
    dispose()
    expect(listener).not.toHaveBeenCalled()
  })

  it('returns undefined when neither the directory nor a session binding is available', () => {
    const h = createHarness()
    expect(h.slotOptions.inject('session-5').provider()).toBeUndefined()
    h.setBinding({ session: { projections: { faceOf: () => ({ getSnapshot: () => undefined }) } } })
    expect(h.slotOptions.inject('session-5').provider()).toBeUndefined()
  })

  it('opens the models settings page and never throws when settings navigation is unavailable', () => {
    const h = createHarness()
    const open = vi.fn()
    h.setSettingsNavigation({ open })
    const injected = h.slotOptions.inject('session-6')

    injected.openModelsSettings()
    expect(open).toHaveBeenCalledWith({ section: 'models' })

    h.setSettingsNavigation(undefined)
    expect(() => injected.openModelsSettings()).not.toThrow()

    h.scope.get.mockImplementation(() => {
      throw new Error('settings service unavailable')
    })
    expect(() => injected.openModelsSettings()).not.toThrow()
  })
})
