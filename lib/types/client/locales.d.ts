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
    readonly 'ocgo.errorDisabled': "用量插件已停用";
    readonly 'ocgo.errorNotFound': "用量接口不存在（HTTP 404）";
    readonly 'ocgo.errorRateLimited': "用量查询被限流，请稍后重试";
    readonly 'ocgo.errorTimeout': "请求超时，请稍后重试";
    readonly 'ocgo.errorInvalid': "用量响应格式无效";
    readonly 'ocgo.errorFetch': "网络请求失败，请检查连接";
    readonly 'ocgo.errorHttp': "请求失败（HTTP {status}）";
    readonly 'ocgo.refresh': "刷新用量";
    readonly 'ocgo.showRemaining': "切换为显示剩余额度";
    readonly 'ocgo.showUsed': "切换为显示已用额度";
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
    readonly 'ocgo.errorDisabled': "Usage plugin is disabled";
    readonly 'ocgo.errorNotFound': "Usage endpoint not found (HTTP 404)";
    readonly 'ocgo.errorRateLimited': "Usage query was rate-limited. Try again later";
    readonly 'ocgo.errorTimeout': "Request timed out. Try again later";
    readonly 'ocgo.errorInvalid': "Invalid usage response";
    readonly 'ocgo.errorFetch': "Network request failed. Check your connection";
    readonly 'ocgo.errorHttp': "Request failed (HTTP {status})";
    readonly 'ocgo.refresh': "Refresh usage";
    readonly 'ocgo.showRemaining': "Show remaining quota";
    readonly 'ocgo.showUsed': "Show used quota";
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
/** Translator seat provided by the slot locale runtime. */
export type TranslateOcgo = (key: OcgoKey, params?: Record<string, unknown>) => string;
/** A localized failure view. Host error codes are never localized on the host. */
export declare function describeFailure(failure: {
    readonly code: string;
    readonly message?: string;
} | null | undefined, t: TranslateOcgo): string;
//# sourceMappingURL=locales.d.ts.map