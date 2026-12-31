/**
 * Unit tests for locale key parity and host-error localization.
 * @module @koco-co/dsh-ocgo-usage/client/locales.test
 */

import { describe, expect, it } from 'vitest'
import { describeFailure, en, NS, zh, type TranslateOcgo } from './locales.ts'

/** Interpolate `{name}` placeholders against one dictionary. */
function translator(dict: Record<string, string>): TranslateOcgo {
  return ((key: string, params?: Record<string, unknown>) => {
    let value = dict[key] ?? key
    for (const [name, replacement] of Object.entries(params ?? {})) {
      value = value.replaceAll(`{${name}}`, String(replacement))
    }
    return value
  }) as TranslateOcgo
}

/** Placeholder names used by one template string. */
function placeholders(template: string): string[] {
  return [...template.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map((match) => match[1]!).toSorted()
}

describe('locale dictionaries', () => {
  it('register under the ocgo namespace with identical key sets', () => {
    expect(NS).toBe('ocgo')
    expect(Object.keys(en).toSorted()).toEqual(Object.keys(zh).toSorted())
  })

  it('have non-empty copy and matching placeholders for every key', () => {
    for (const key of Object.keys(zh) as Array<keyof typeof zh>) {
      expect(zh[key].trim().length, `zh ${key}`).toBeGreaterThan(0)
      expect(en[key].trim().length, `en ${key}`).toBeGreaterThan(0)
      expect(placeholders(en[key]), `placeholders ${key}`).toEqual(placeholders(zh[key]))
    }
  })
})

describe('describeFailure', () => {
  const t = translator(en)
  const tZh = translator(zh)

  it('maps known host codes to localized copy and ignores the raw detail', () => {
    const cases: Array<[string, string]> = [
      ['disabled', en['ocgo.errorDisabled']],
      ['notfound', en['ocgo.errorNotFound']],
      ['ratelimited', en['ocgo.errorRateLimited']],
      ['timeout', en['ocgo.errorTimeout']],
      ['invalid', en['ocgo.errorInvalid']],
      ['fetch', en['ocgo.errorFetch']],
    ]
    for (const [code, expected] of cases) {
      expect(describeFailure({ code, message: 'raw host detail' }, t)).toBe(expected)
    }
    expect(
      describeFailure({ code: 'timeout', message: 'Request timed out after 1000ms' }, tZh),
    ).toBe(zh['ocgo.errorTimeout'])
  })

  it('maps auth codes to settings guidance', () => {
    expect(describeFailure({ code: 'noconfig' }, t)).toBe(en['ocgo.authTooltip'])
    for (const code of ['unauthorized', 'http401', 'http403']) {
      expect(describeFailure({ code, message: 'raw detail' }, t)).toBe(
        en['ocgo.unauthorizedTooltip'],
      )
    }
  })

  it('formats HTTP status codes with the status parameter', () => {
    expect(describeFailure({ code: 'http500' }, t)).toBe('Request failed (HTTP 500)')
    expect(describeFailure({ code: 'http429', message: 'raw' }, t)).toBe(
      'Request failed (HTTP 429)',
    )
    expect(describeFailure({ code: 'http503' }, tZh)).toBe('请求失败（HTTP 503）')
  })

  it('only displays the host detail for unmapped codes', () => {
    expect(describeFailure({ code: 'http', message: 'raw detail' }, t)).toBe(
      'Query failed: raw detail',
    )
    expect(describeFailure({ code: 'http5000', message: 'raw detail' }, t)).toBe(
      'Query failed: raw detail',
    )
    expect(describeFailure({ code: 'weird' }, t)).toBe('Query failed')
    expect(describeFailure({ code: 'weird', message: '' }, t)).toBe('Query failed')
    expect(describeFailure(null, t)).toBe('Query failed')
    expect(describeFailure(undefined, tZh)).toBe('查询失败')
  })
})
