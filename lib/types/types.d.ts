/**
 * Shared types for @koco-co/dsh-ocgo-usage.
 * @module @koco-co/dsh-ocgo-usage/types
 */
/** One of the three OpenCode Go usage windows. */
export type UsageWindowKind = 'rolling' | 'weekly' | 'monthly';
/** Whether the window is still usable or the account is rate-limited. */
export type UsageStatus = 'ok' | 'rate-limited';
/** One usage window: percent used + seconds until reset. */
export interface UsageWindow {
    /** Window identity. */
    readonly kind: UsageWindowKind;
    /** 0–100 integer percent. */
    readonly percent: number;
    /** Seconds until the window resets (derived from the API `resetsAt`). */
    readonly resetInSec: number;
    /** `rate-limited` when the window is exhausted. */
    readonly status: UsageStatus;
}
/** Normalized usage shape shared by every fetch path. */
export interface NormalizedUsage {
    /** Epoch ms of the last successful fetch (data freshness). */
    readonly updatedAt: number;
    /** Any window may be missing (new account, no Go subscription). */
    readonly rolling?: UsageWindow;
    readonly weekly?: UsageWindow;
    readonly monthly?: UsageWindow;
}
/** Fully resolved plugin configuration. */
export interface OcgoConfig {
    /** Manual API key override from $DSH_HOME/ocgo-usage.json (never env). */
    readonly apiKey?: string;
    /** OpenCode API base URL (the usage endpoint is `${baseUrl}/zen/go/v1/usage`). */
    readonly baseUrl: string;
    /** Cache TTL in seconds, clamped to [60, 3600]. */
    readonly cacheTTL: number;
    /** HTTP timeout in milliseconds. */
    readonly timeoutMs: number;
}
/** One window serialized for the browser (no session identity). */
export type UsageWindowView = UsageWindow;
/** The browser-facing snapshot served by the host JSON endpoint. */
export interface OcgoUsageView {
    /** Epoch ms of the last successful fetch (absent before any success). */
    readonly updatedAt?: number;
    readonly rolling?: UsageWindowView;
    readonly weekly?: UsageWindowView;
    readonly monthly?: UsageWindowView;
    /** Machine-readable error code, present only on failure. */
    readonly error?: string;
    /** Human-readable failure detail (never contains the API key). */
    readonly message?: string;
}
/** One masked secret field for the browser config editor (never the full value). */
export interface MaskedSecret {
    /** Whether a value is currently set (env or config file). */
    readonly set: boolean;
    /** The last 4 characters of the value (full value when ≤ 4 chars). */
    readonly tail: string;
}
/** Which key the plugin currently uses: the manual override, the DSH credential, or none. */
export type ApiKeySource = 'manual' | 'auto' | 'none';
/** The browser-facing config view: which fields are set, masked. */
export interface MaskedConfigView {
    /** Manual override saved in `$DSH_HOME/ocgo-usage.json` (masked). */
    readonly manual: MaskedSecret;
    /** Key resolved from DSH credentials / `OPENCODE_GO_API_KEY` (masked). */
    readonly auto: MaskedSecret;
    /** Which key wins right now (manual > auto). */
    readonly source: ApiKeySource;
}
//# sourceMappingURL=types.d.ts.map