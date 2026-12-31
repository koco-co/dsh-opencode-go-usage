/**
 * @koco-co/dsh-ocgo-usage locale dictionaries (zh/en).
 * @module @koco-co/dsh-ocgo-usage/client/locales
 */

/** Dictionary namespace this package registers. */
export const NS = 'ocgo'

/** Chinese copy. */
export const zh = {
  'ocgo.loading': '正在读取用量',
  'ocgo.unavailable': '用量不可用',
  'ocgo.authMissing': 'API Key 未设置',
  'ocgo.authTooltip': '在 DSH 设置 → 模型中配置 opencode-go API Key',
  'ocgo.unauthorizedTooltip': 'API Key 无效，请在 DSH 设置 → 模型中检查 opencode-go API Key',
  'ocgo.error': '查询失败',
  'ocgo.errorWithMessage': '查询失败：{message}',
  'ocgo.errorDisabled': '用量插件已停用',
  'ocgo.errorNotFound': '用量接口不存在（HTTP 404）',
  'ocgo.errorRateLimited': '用量查询被限流，请稍后重试',
  'ocgo.errorTimeout': '请求超时，请稍后重试',
  'ocgo.errorInvalid': '用量响应格式无效',
  'ocgo.errorFetch': '网络请求失败，请检查连接',
  'ocgo.errorHttp': '请求失败（HTTP {status}）',
  'ocgo.refresh': '刷新用量',
  'ocgo.showRemaining': '切换为显示剩余额度',
  'ocgo.showUsed': '切换为显示已用额度',
  'ocgo.refreshFailed': '刷新失败',
  'ocgo.fetchedAt': '更新于 {time}',
  'ocgo.rolling': '5h 滚动',
  'ocgo.weekly': '每周',
  'ocgo.monthly': '每月',
  'ocgo.resetsIn': '剩余 {duration}',
  'ocgo.expand': '展开用量详情',
  'ocgo.collapse': '收起用量详情',
  'ocgo.menuLabel': 'OpenCode Go 用量详情',
  'ocgo.sep': '·',
} as const

/** English copy. */
export const en = {
  'ocgo.loading': 'Loading usage',
  'ocgo.unavailable': 'Usage unavailable',
  'ocgo.authMissing': 'API key not set',
  'ocgo.authTooltip': 'Set the opencode-go API key in DSH Settings → Models',
  'ocgo.unauthorizedTooltip':
    'The API key was rejected. Check the opencode-go key in DSH Settings → Models',
  'ocgo.error': 'Query failed',
  'ocgo.errorWithMessage': 'Query failed: {message}',
  'ocgo.errorDisabled': 'Usage plugin is disabled',
  'ocgo.errorNotFound': 'Usage endpoint not found (HTTP 404)',
  'ocgo.errorRateLimited': 'Usage query was rate-limited. Try again later',
  'ocgo.errorTimeout': 'Request timed out. Try again later',
  'ocgo.errorInvalid': 'Invalid usage response',
  'ocgo.errorFetch': 'Network request failed. Check your connection',
  'ocgo.errorHttp': 'Request failed (HTTP {status})',
  'ocgo.refresh': 'Refresh usage',
  'ocgo.showRemaining': 'Show remaining quota',
  'ocgo.showUsed': 'Show used quota',
  'ocgo.refreshFailed': 'Refresh failed',
  'ocgo.fetchedAt': 'Updated {time}',
  'ocgo.rolling': '5h rolling',
  'ocgo.weekly': 'Weekly',
  'ocgo.monthly': 'Monthly',
  'ocgo.resetsIn': 'resets in {duration}',
  'ocgo.expand': 'Show usage details',
  'ocgo.collapse': 'Hide usage details',
  'ocgo.menuLabel': 'OpenCode Go usage details',
  'ocgo.sep': '·',
} as const

/** Key type of the dictionary (for the LocaleNamespaceMap merge). */
export type OcgoKey = keyof typeof zh

/** Translator seat provided by the slot locale runtime. */
export type TranslateOcgo = (key: OcgoKey, params?: Record<string, unknown>) => string

/** Host error codes with dedicated localized messages. */
const ERROR_KEYS: Partial<Record<string, OcgoKey>> = {
  disabled: 'ocgo.errorDisabled',
  notfound: 'ocgo.errorNotFound',
  ratelimited: 'ocgo.errorRateLimited',
  timeout: 'ocgo.errorTimeout',
  invalid: 'ocgo.errorInvalid',
  fetch: 'ocgo.errorFetch',
}

/** Auth-related codes map to the same guidance the chip tooltip uses. */
const AUTH_ERROR_KEYS: Partial<Record<string, OcgoKey>> = {
  noconfig: 'ocgo.authTooltip',
  unauthorized: 'ocgo.unauthorizedTooltip',
  http401: 'ocgo.unauthorizedTooltip',
  http403: 'ocgo.unauthorizedTooltip',
}

/** Host codes that carry an HTTP status, including browser-side non-2xx responses. */
const HTTP_ERROR_CODE = /^http(\d{3})$/

/** A localized failure view. Host error codes are never localized on the host. */
export function describeFailure(
  failure: { readonly code: string; readonly message?: string } | null | undefined,
  t: TranslateOcgo,
): string {
  const code = failure?.code ?? ''
  const authKey = AUTH_ERROR_KEYS[code]
  if (authKey !== undefined) return t(authKey)
  const httpMatch = HTTP_ERROR_CODE.exec(code)
  if (httpMatch !== null) return t('ocgo.errorHttp', { status: httpMatch[1] })
  const key = ERROR_KEYS[code]
  if (key !== undefined) return t(key)
  const message = failure?.message
  if (message !== undefined && message.length > 0) {
    return t('ocgo.errorWithMessage', { message })
  }
  return t('ocgo.error')
}
