/**
 * Unit tests for the DSH credential seam and its ambient fallback.
 * @module @koco-co/dsh-ocgo-usage/credentials.test
 */

import type { Context } from '@deepseek-ai/cordis'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OPENCODE_GO_API_KEY_REF, resolveStoredApiKey } from './credentials.ts'

describe('resolveStoredApiKey', () => {
  let saved: string | undefined

  beforeEach(() => {
    saved = process.env[OPENCODE_GO_API_KEY_REF]
    delete process.env[OPENCODE_GO_API_KEY_REF]
  })

  afterEach(() => {
    if (saved === undefined) delete process.env[OPENCODE_GO_API_KEY_REF]
    else process.env[OPENCODE_GO_API_KEY_REF] = saved
  })

  it('returns the trimmed key DSH stored for opencode-go', async () => {
    const resolve = vi.fn(async () => ({ value: '  oc_sk_stored  ' }))
    const ctx = { credentials: { resolve } } as unknown as Context
    expect(await resolveStoredApiKey(ctx)).toBe('oc_sk_stored')
    expect(resolve).toHaveBeenCalledWith(OPENCODE_GO_API_KEY_REF)
  })

  it('falls back to a non-blank ambient env var when the stored value is blank', async () => {
    process.env[OPENCODE_GO_API_KEY_REF] = '  oc_sk_env  '
    const ctx = {
      credentials: { resolve: vi.fn(async () => ({ value: '   ' })) },
    } as unknown as Context
    expect(await resolveStoredApiKey(ctx)).toBe('oc_sk_env')
  })

  it('falls back to the ambient env var when the resolver throws', async () => {
    process.env[OPENCODE_GO_API_KEY_REF] = 'oc_sk_env'
    const ctx = {
      credentials: {
        resolve: vi.fn(async () => {
          throw new Error('credential store unavailable')
        }),
      },
    } as unknown as Context
    expect(await resolveStoredApiKey(ctx)).toBe('oc_sk_env')
  })

  it('returns undefined when no stored or ambient key is available', async () => {
    const missing = { credentials: { resolve: vi.fn(async () => undefined) } } as unknown as Context
    expect(await resolveStoredApiKey(missing)).toBeUndefined()
    expect(await resolveStoredApiKey({} as Context)).toBeUndefined()
    process.env[OPENCODE_GO_API_KEY_REF] = '   '
    expect(await resolveStoredApiKey(missing)).toBeUndefined()
  })
})
