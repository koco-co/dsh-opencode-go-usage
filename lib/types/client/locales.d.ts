/**
 * @koco-co/dsh-ocgo-usage locale dictionaries (zh/en).
 * @module @koco-co/dsh-ocgo-usage/client/locales
 */
/** Dictionary namespace this package registers. */
export declare const NS = "ocgo";
/** Chinese copy. */
export declare const zh: {
    readonly 'ocgo.loading': "正在读取用量";
    readonly 'ocgo.unavailable': "用量不可用";
    readonly 'ocgo.authMissing': "API Key 未设置";
    readonly 'ocgo.authTooltip': "在 DSH 设置 → 模型中配置 opencode-go API Key";
    readonly 'ocgo.unauthorizedTooltip': "API Key 无效，请在 DSH 设置 → 模型中检查 opencode-go API Key";
    readonly 'ocgo.error': "查询失败";
    readonly 'ocgo.errorWithMessage': "查询失败：{message}";
    readonly 'ocgo.refresh': "刷新用量";
    readonly 'ocgo.refreshFailed': "刷新失败";
    readonly 'ocgo.fetchedAt': "更新于 {time}";
    readonly 'ocgo.rolling': "5h 滚动";
    readonly 'ocgo.weekly': "每周";
    readonly 'ocgo.monthly': "每月";
    readonly 'ocgo.resetsIn': "剩余 {duration}";
    readonly 'ocgo.expand': "展开用量详情";
    readonly 'ocgo.collapse': "收起用量详情";
    readonly 'ocgo.menuLabel': "OpenCode Go 用量详情";
    readonly 'ocgo.sep': "·";
};
/** English copy. */
export declare const en: {
    readonly 'ocgo.loading': "Loading usage";
    readonly 'ocgo.unavailable': "Usage unavailable";
    readonly 'ocgo.authMissing': "API key not set";
    readonly 'ocgo.authTooltip': "Set the opencode-go API key in DSH Settings → Models";
    readonly 'ocgo.unauthorizedTooltip': "The API key was rejected. Check the opencode-go key in DSH Settings → Models";
    readonly 'ocgo.error': "Query failed";
    readonly 'ocgo.errorWithMessage': "Query failed: {message}";
    readonly 'ocgo.refresh': "Refresh usage";
    readonly 'ocgo.refreshFailed': "Refresh failed";
    readonly 'ocgo.fetchedAt': "Updated {time}";
    readonly 'ocgo.rolling': "5h rolling";
    readonly 'ocgo.weekly': "Weekly";
    readonly 'ocgo.monthly': "Monthly";
    readonly 'ocgo.resetsIn': "resets in {duration}";
    readonly 'ocgo.expand': "Show usage details";
    readonly 'ocgo.collapse': "Hide usage details";
    readonly 'ocgo.menuLabel': "OpenCode Go usage details";
    readonly 'ocgo.sep': "·";
};
/** Key type of the dictionary (for the LocaleNamespaceMap merge). */
export type OcgoKey = keyof typeof zh;
//# sourceMappingURL=locales.d.ts.map