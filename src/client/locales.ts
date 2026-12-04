/**
 * @koco-co/dsh-ocgo-usage locale dictionaries (zh/en).
 * @module @koco-co/dsh-ocgo-usage/client/locales
 */

/** Dictionary namespace this package registers. */
export const NS = 'ocgo'

/** Chinese copy. */
export const zh = {
  'ocgo.unavailable': '用量不可用',
  'ocgo.error': '查询失败：{code}',
  'ocgo.noconfig':
    '未找到 API Key：请先在 DSH 中配置 opencode-go 模型（会自动读取 OPENCODE_GO_API_KEY）',
  'ocgo.refresh': '刷新',
  'ocgo.fetchedAt': 'upd {time}',
  'ocgo.rolling': '5h 滚动',
  'ocgo.weekly': '每周',
  'ocgo.monthly': '每月',
  'ocgo.rateLimited': '已限流',
  'ocgo.resetsIn': '剩余 {duration}',
  'ocgo.expand': '展开用量详情',
  'ocgo.collapse': '收起',
  'ocgo.sep': '·',
  'ocgo.set': '设置',
  'ocgo.save': '保存',
  'ocgo.saving': '验证中…',
  'ocgo.clearManual': '清除手动 Key',
  'ocgo.apiKey': 'API Key',
  'ocgo.apiKeyHint': '留空则使用 DSH 中为 opencode-go 配置的 Key，保存前会先验证。',
  'ocgo.autoFound': '已从 DSH 自动读取：••••{tail}',
  'ocgo.autoMissing': 'DSH 中未找到 OPENCODE_GO_API_KEY',
  'ocgo.manualActive': '手动 Key 生效：••••{tail}',
  'ocgo.saveFailed': '保存失败：{message}',
  'ocgo.setHint': '点击外部或按 Esc 保存',
} as const

/** English copy. */
export const en = {
  'ocgo.unavailable': 'usage unavailable',
  'ocgo.error': 'Query failed: {code}',
  'ocgo.noconfig':
    'No API key found: configure an opencode-go model in DSH first (OPENCODE_GO_API_KEY is read automatically)',
  'ocgo.refresh': 'Refresh',
  'ocgo.fetchedAt': 'upd {time}',
  'ocgo.rolling': '5h Rolling',
  'ocgo.weekly': 'Weekly',
  'ocgo.monthly': 'Monthly',
  'ocgo.rateLimited': 'rate-limited',
  'ocgo.resetsIn': 'resets in {duration}',
  'ocgo.expand': 'Show usage details',
  'ocgo.collapse': 'Collapse',
  'ocgo.sep': '·',
  'ocgo.set': 'Set',
  'ocgo.save': 'Save',
  'ocgo.saving': 'Checking…',
  'ocgo.clearManual': 'Clear manual key',
  'ocgo.apiKey': 'API Key',
  'ocgo.apiKeyHint':
    'Leave empty to use the key DSH configured for opencode-go; it is validated before saving.',
  'ocgo.autoFound': 'Read from DSH: ••••{tail}',
  'ocgo.autoMissing': 'OPENCODE_GO_API_KEY not found in DSH',
  'ocgo.manualActive': 'Manual key active: ••••{tail}',
  'ocgo.saveFailed': 'Save failed: {message}',
  'ocgo.setHint': 'click outside or press Esc to save',
} as const

/** Key type of the dictionary (for the LocaleNamespaceMap merge). */
export type OcgoKey = keyof typeof zh
