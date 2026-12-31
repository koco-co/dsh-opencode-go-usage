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
  'ocgo.refresh': '刷新用量',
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
  'ocgo.refresh': 'Refresh usage',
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
