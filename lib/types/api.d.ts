/**
 * HTTP fetch + response adapters for @koco-co/dsh-ocgo-usage
 *
 * API-key path: GET `${baseUrl}/zen/go/v1/usage` with
 * `Authorization: Bearer <OPENCODE_GO_API_KEY>`. The response carries the
 * rolling 5h / weekly / monthly windows:
 *
 *   { usage: { rolling: { status, percent, resetsAt },
 *              weekly:  { status, percent, resetsAt },
 *              monthly: { status, percent, resetsAt } } }
 *
 * The key comes from the service (DSH credentials for opencode-go); this
 * module only performs the HTTP read and normalizes the payload into
 * {@link NormalizedUsage}.
 * @module @koco-co/dsh-ocgo-usage/api
 */
import type { NormalizedUsage, OcgoConfig } from './types.ts';
/** Path of the API-key usage endpoint, relative to the configured base URL. */
export declare const USAGE_PATH = "/zen/go/v1/usage";
/** Error thrown by the HTTP / parsing layer; carries a short code for the UI. */
export declare class UsageError extends Error {
    readonly code: string;
    readonly name = "UsageError";
    constructor(message: string, code: string, options?: ErrorOptions);
}
/** Fetch usage through the API-key path. Throws UsageError on any failure. */
export declare function fetchViaApiKey(apiKey: string, cfg: OcgoConfig, now?: number): Promise<Omit<NormalizedUsage, 'updatedAt'>>;
/** Normalize the API response body into the shared usage shape. */
export declare function fromUsagePayload(payload: unknown, now?: number): Omit<NormalizedUsage, 'updatedAt'>;
/** Fetch usage with the resolved API key and stamp the fetch timestamp. */
export declare function fetchUsage(apiKey: string, cfg: OcgoConfig, now?: number): Promise<NormalizedUsage>;
//# sourceMappingURL=api.d.ts.map