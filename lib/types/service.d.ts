/**
 * @koco-co/dsh-ocgo-usage host service — the cached OpenCode Go usage read.
 *
 * Resolves the API key on every query (manual override > DSH credential),
 * fetches `/zen/go/v1/usage`, and caches the result so the browser readout can
 * poll without spamming opencode.ai.
 * @module @koco-co/dsh-ocgo-usage/service
 */
import { Context, Service } from '@deepseek-ai/cordis';
import type { ApiKeySource, MaskedConfigView, OcgoUsageView } from './types.ts';
export type { NormalizedUsage, OcgoUsageView, UsageWindow, UsageWindowKind, UsageStatus, } from './types.ts';
/** Plugin configuration. */
export interface OcgoUsageConfig {
    /** Master switch for the plugin (host routes + browser readout). */
    enabled?: boolean;
}
/** Collaborators the service needs from the plugin entry point. */
export interface OcgoUsageServiceOptions {
    /** Resolve the key DSH stored for the opencode-go provider. */
    resolveAutoKey?: () => Promise<string | undefined>;
}
/** The resolved key state: manual override and the automatic credential. */
export interface ApiKeyState {
    /** Manual override from $DSH_HOME/ocgo-usage.json. */
    readonly manual?: string;
    /** Key resolved from DSH credentials / ambient env. */
    readonly auto?: string;
    /** Which key a query uses (manual wins when both exist). */
    readonly source: ApiKeySource;
}
/** After a failed fetch, skip further provider queries for this long. */
export declare const FAILURE_COOLDOWN_MS = 60000;
declare module '@deepseek-ai/cordis' {
    interface Context {
        ocgoUsage: OcgoUsageService;
    }
}
/**
 * Cached OpenCode Go usage read. `view()` answers from a fresh cache,
 * otherwise queries the provider (deduped when concurrent). A failed query
 * enters a short cooldown so a broken key is not hammered by the poller.
 */
export declare class OcgoUsageService extends Service {
    private readonly enabled;
    private readonly resolveAutoKey;
    private cached;
    private cachedAt;
    private failureUntilMs;
    private lastError;
    private inflight;
    constructor(ctx: Context, config?: OcgoUsageConfig, options?: OcgoUsageServiceOptions);
    /** Whether the service answers queries while enabled. */
    isEnabled(): boolean;
    /** Cache TTL from the live config (seconds → ms). */
    private ttlMs;
    /** Resolve both key sources; manual wins when both exist. */
    keyState(): Promise<ApiKeyState>;
    /** Masked key view for the browser config editor. */
    maskedConfig(): Promise<MaskedConfigView>;
    /**
     * Validate a candidate manual key by performing one usage read. Throws
     * UsageError (code `unauthorized` for a rejected key) on failure.
     */
    validateApiKey(apiKey: string): Promise<void>;
    /** RPC: most recent usage view. Returns the cached view when it is still
     * fresh, otherwise re-queries the provider (deduped when concurrent). */
    view(): Promise<OcgoUsageView>;
    /** RPC: force a fresh provider query (bypasses the cache window). */
    refresh(): Promise<OcgoUsageView>;
    /**
     * Drop the cached usage, the failure cooldown, and the last error so the
     * next read re-queries with the freshly written key. Called after a config
     * edit.
     */
    invalidateCache(): void;
    private query;
}
//# sourceMappingURL=service.d.ts.map