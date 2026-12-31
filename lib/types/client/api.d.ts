/**
 * Browser-side client for the plugin's same-origin usage routes.
 * @module @koco-co/dsh-ocgo-usage/client/api
 */
import type { OcgoUsageView } from '../types.ts';
/** A failed browser request, carrying a host-style error code for localization. */
export declare class OcgoRequestError extends Error {
    readonly code: string;
    readonly name = "OcgoRequestError";
    constructor(message: string, code: string);
}
/**
 * Same-origin JSON fetch helper. Non-2xx responses become `http<status>`
 * errors; a malformed success body becomes `invalid`. Rejected fetches stay
 * native errors so callers can classify them as network failures.
 */
export declare function ocgoFetch<T>(path: string, init?: RequestInit): Promise<T>;
/** The host usage API as the browser sees it (same-origin JSON endpoints). */
export declare const ocgoApi: {
    view: () => Promise<OcgoUsageView>;
    refresh: () => Promise<OcgoUsageView>;
};
//# sourceMappingURL=api.d.ts.map