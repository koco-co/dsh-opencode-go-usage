/**
 * @koco-co/dsh-ocgo-usage locale dictionaries (zh/en).
 * @module @koco-co/dsh-ocgo-usage/client/locales
 */
/** Dictionary namespace this package registers. */
export declare const NS = "ocgo";
/** Chinese copy. */
export declare const zh: {
    readonly 'ocgo.unavailable': "用量不可用";
    readonly 'ocgo.error': "查询失败：{code}";
    readonly 'ocgo.noconfig': "未找到 API Key：请先在 DSH 中配置 opencode-go 模型（会自动读取 OPENCODE_GO_API_KEY）";
    readonly 'ocgo.refresh': "刷新";
    readonly 'ocgo.fetchedAt': "upd {time}";
    readonly 'ocgo.rolling': "5h 滚动";
    readonly 'ocgo.weekly': "每周";
    readonly 'ocgo.monthly': "每月";
    readonly 'ocgo.rateLimited': "已限流";
    readonly 'ocgo.resetsIn': "剩余 {duration}";
    readonly 'ocgo.expand': "展开用量详情";
    readonly 'ocgo.collapse': "收起";
    readonly 'ocgo.sep': "·";
    readonly 'ocgo.set': "设置";
    readonly 'ocgo.save': "保存";
    readonly 'ocgo.saving': "验证中…";
    readonly 'ocgo.clearManual': "清除手动 Key";
    readonly 'ocgo.apiKey': "API Key";
    readonly 'ocgo.apiKeyHint': "留空则使用 DSH 中为 opencode-go 配置的 Key，保存前会先验证。";
    readonly 'ocgo.autoFound': "已从 DSH 自动读取：••••{tail}";
    readonly 'ocgo.autoMissing': "DSH 中未找到 OPENCODE_GO_API_KEY";
    readonly 'ocgo.manualActive': "手动 Key 生效：••••{tail}";
    readonly 'ocgo.saveFailed': "保存失败：{message}";
    readonly 'ocgo.setHint': "点击外部或按 Esc 保存";
};
/** English copy. */
export declare const en: {
    readonly 'ocgo.unavailable': "usage unavailable";
    readonly 'ocgo.error': "Query failed: {code}";
    readonly 'ocgo.noconfig': "No API key found: configure an opencode-go model in DSH first (OPENCODE_GO_API_KEY is read automatically)";
    readonly 'ocgo.refresh': "Refresh";
    readonly 'ocgo.fetchedAt': "upd {time}";
    readonly 'ocgo.rolling': "5h Rolling";
    readonly 'ocgo.weekly': "Weekly";
    readonly 'ocgo.monthly': "Monthly";
    readonly 'ocgo.rateLimited': "rate-limited";
    readonly 'ocgo.resetsIn': "resets in {duration}";
    readonly 'ocgo.expand': "Show usage details";
    readonly 'ocgo.collapse': "Collapse";
    readonly 'ocgo.sep': "·";
    readonly 'ocgo.set': "Set";
    readonly 'ocgo.save': "Save";
    readonly 'ocgo.saving': "Checking…";
    readonly 'ocgo.clearManual': "Clear manual key";
    readonly 'ocgo.apiKey': "API Key";
    readonly 'ocgo.apiKeyHint': "Leave empty to use the key DSH configured for opencode-go; it is validated before saving.";
    readonly 'ocgo.autoFound': "Read from DSH: ••••{tail}";
    readonly 'ocgo.autoMissing': "OPENCODE_GO_API_KEY not found in DSH";
    readonly 'ocgo.manualActive': "Manual key active: ••••{tail}";
    readonly 'ocgo.saveFailed': "Save failed: {message}";
    readonly 'ocgo.setHint': "click outside or press Esc to save";
};
/** Key type of the dictionary (for the LocaleNamespaceMap merge). */
export type OcgoKey = keyof typeof zh;
//# sourceMappingURL=locales.d.ts.map