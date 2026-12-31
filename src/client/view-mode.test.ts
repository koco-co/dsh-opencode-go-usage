import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_VIEW_MODE,
  VIEW_MODE_STORAGE_KEY,
  displayPercent,
  otherViewMode,
  parseViewMode,
  readViewMode,
  writeViewMode,
} from './view-mode.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('usage view mode', () => {
  it('shows used percent as-is and remaining as the complement', () => {
    expect(displayPercent(92, 'used')).toBe(92)
    expect(displayPercent(92, 'remaining')).toBe(8)
    expect(displayPercent(0, 'remaining')).toBe(100)
  })

  it('clamps out-of-range values', () => {
    expect(displayPercent(120, 'used')).toBe(100)
    expect(displayPercent(-5, 'remaining')).toBe(100)
  })

  it('shows nothing remaining for a rate-limited window', () => {
    expect(displayPercent(40, 'remaining', true)).toBe(0)
    expect(displayPercent(40, 'used', true)).toBe(40)
  })

  it('falls back to used for unknown stored values', () => {
    expect(parseViewMode('remaining')).toBe('remaining')
    expect(parseViewMode('used')).toBe('used')
    expect(parseViewMode(null)).toBe('used')
    expect(parseViewMode('x')).toBe('used')
  })

  it('toggles between the two modes', () => {
    expect(otherViewMode('used')).toBe('remaining')
    expect(otherViewMode('remaining')).toBe('used')
  })
})

describe('view mode persistence', () => {
  it('writes and reads the choice through localStorage', () => {
    const store = new Map<string, string>()
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value)
        },
      },
    })

    expect(readViewMode()).toBe(DEFAULT_VIEW_MODE)
    writeViewMode('remaining')
    expect(store.get(VIEW_MODE_STORAGE_KEY)).toBe('remaining')
    expect(readViewMode()).toBe('remaining')
  })

  it('falls back to used and ignores write failures when storage is unavailable', () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new Error('storage disabled')
      },
    })

    expect(readViewMode()).toBe(DEFAULT_VIEW_MODE)
    expect(() => {
      writeViewMode('remaining')
    }).not.toThrow()
  })
})
