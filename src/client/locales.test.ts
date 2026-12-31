import { describe, expect, it } from 'vitest'
import { describeFailure, en, zh, type OcgoKey, type TranslateOcgo } from './locales.ts'

function translator(dictionary: Readonly<Record<OcgoKey, string>>): TranslateOcgo {
  return (key, params) =>
    dictionary[key].replace(/\{(\w+)\}/g, (placeholder, name: string) => {
      const value = params?.[name]
      return value === undefined ? placeholder : String(value)
    })
}

const tZh = translator(zh)
const tEn = translator(en)

describe('locale dictionaries', () => {
  it('defines the same non-empty keys in zh and en', () => {
    expect(Object.keys(en)).toEqual(Object.keys(zh))
    for (const key of Object.keys(zh) as OcgoKey[]) {
      expect(zh[key].trim().length).toBeGreaterThan(0)
      expect(en[key].trim().length).toBeGreaterThan(0)
    }
  })
})

describe('describeFailure', () => {
  it.each([
    ['noconfig', zh['ocgo.authTooltip'], en['ocgo.authTooltip']],
    ['unauthorized', zh['ocgo.unauthorizedTooltip'], en['ocgo.unauthorizedTooltip']],
    ['http401', zh['ocgo.unauthorizedTooltip'], en['ocgo.unauthorizedTooltip']],
    ['http403', zh['ocgo.unauthorizedTooltip'], en['ocgo.unauthorizedTooltip']],
    ['disabled', '用量插件已停用', 'Usage plugin is disabled'],
    ['notfound', '用量接口不存在（HTTP 404）', 'Usage endpoint not found (HTTP 404)'],
    ['ratelimited', '用量查询被限流，请稍后重试', 'Usage query was rate-limited. Try again later'],
    ['timeout', '请求超时，请稍后重试', 'Request timed out. Try again later'],
    ['invalid', '用量响应格式无效', 'Invalid usage response'],
    ['fetch', '网络请求失败，请检查连接', 'Network request failed. Check your connection'],
    ['http503', '请求失败（HTTP 503）', 'Request failed (HTTP 503)'],
  ])('maps %s to localized text without exposing the host message', (code, zhText, enText) => {
    const failure = { code, message: 'raw host detail' }
    expect(describeFailure(failure, tZh)).toBe(zhText)
    expect(describeFailure(failure, tEn)).toBe(enText)
  })

  it('falls back to the host message only for unmapped codes', () => {
    const failure = { code: 'upstream-maintenance', message: 'Maintenance until 18:00' }
    expect(describeFailure(failure, tZh)).toBe('查询失败：Maintenance until 18:00')
    expect(describeFailure(failure, tEn)).toBe('Query failed: Maintenance until 18:00')
  })

  it('uses generic copy when there is no code or message to show', () => {
    expect(describeFailure({ code: 'unknown' }, tZh)).toBe('查询失败')
    expect(describeFailure({ code: 'unknown', message: '' }, tEn)).toBe('Query failed')
    expect(describeFailure(null, tZh)).toBe('查询失败')
    expect(describeFailure(undefined, tEn)).toBe('Query failed')
  })
})
