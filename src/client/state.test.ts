/**
 * Unit tests for failure normalization and dock-entry fallback states.
 * @module @koco-co/dsh-ocgo-usage/client/state.test
 */

import { describe, expect, it } from 'vitest'
import type { OcgoUsageView, UsageWindow } from '../types.ts'
import { OcgoRequestError } from './api.ts'
import { isAuthFailure, resolveDockView, toUsageFailure } from './state.ts'

const WINDOW: UsageWindow = {
  kind: 'rolling',
  percent: 7,
  resetInSec: 60,
  status: 'ok',
}

const DATA: OcgoUsageView = { updatedAt: 1_700_000_000_000, rolling: WINDOW }

describe('isAuthFailure', () => {
  it('recognizes only the auth-related codes', () => {
    for (const code of ['noconfig', 'unauthorized', 'http401', 'http403']) {
      expect(isAuthFailure(code)).toBe(true)
    }
    for (const code of ['timeout', 'http500', 'notfound', '']) {
      expect(isAuthFailure(code)).toBe(false)
    }
  })
})

describe('toUsageFailure', () => {
  it('keeps a request error code and optional message', () => {
    expect(toUsageFailure(new OcgoRequestError('Request timed out', 'timeout'))).toEqual({
      code: 'timeout',
      message: 'Request timed out',
    })
    const empty = toUsageFailure(new OcgoRequestError('', 'timeout'))
    expect(empty).toEqual({ code: 'timeout' })
    expect(empty).not.toHaveProperty('message')
  })

  it('normalizes other thrown values to fetch failures', () => {
    expect(toUsageFailure(new Error('socket closed'))).toEqual({
      code: 'fetch',
      message: 'socket closed',
    })
    expect(toUsageFailure('socket closed')).toEqual({ code: 'fetch', message: 'socket closed' })
  })
})

describe('resolveDockView', () => {
  const base = {
    visible: true,
    loading: false,
    data: null,
    failure: null,
    windows: [],
  } as const

  it('hides the entry whenever the provider is not opencode-go', () => {
    expect(
      resolveDockView({ ...base, visible: false, loading: true, data: DATA, windows: [WINDOW] }),
    ).toEqual({ kind: 'hidden' })
  })

  it('shows the loading placeholder only for an empty first read', () => {
    expect(resolveDockView({ ...base, loading: true, data: null, failure: null })).toEqual({
      kind: 'loading',
    })
    expect(
      resolveDockView({ ...base, loading: true, data: null, failure: { code: 'timeout' } }),
    ).toEqual({ kind: 'error', failure: { code: 'timeout' } })
    expect(resolveDockView({ ...base, loading: true, data: DATA, windows: [WINDOW] })).toEqual({
      kind: 'ready',
      data: DATA,
      windows: [WINDOW],
    })
  })

  it('shows auth guidance for missing or rejected keys, even with old data present', () => {
    for (const code of ['noconfig', 'unauthorized', 'http401', 'http403']) {
      expect(
        resolveDockView({
          ...base,
          data: DATA,
          failure: { code },
          windows: [WINDOW],
        }),
      ).toEqual({ kind: 'auth', failure: { code } })
    }
  })

  it('falls back to an error chip when no snapshot is available', () => {
    expect(resolveDockView({ ...base, data: null, failure: { code: 'http500' } })).toEqual({
      kind: 'error',
      failure: { code: 'http500' },
    })
    expect(resolveDockView({ ...base, data: null, failure: null })).toEqual({
      kind: 'error',
      failure: null,
    })
  })

  it('keeps the unavailable state when a snapshot has no readable windows', () => {
    expect(resolveDockView({ ...base, data: DATA, windows: [] })).toEqual({ kind: 'empty' })
  })

  it('renders the ready state when data and windows exist', () => {
    expect(
      resolveDockView({ ...base, data: DATA, failure: { code: 'timeout' }, windows: [WINDOW] }),
    ).toEqual({ kind: 'ready', data: DATA, windows: [WINDOW] })
  })
})
