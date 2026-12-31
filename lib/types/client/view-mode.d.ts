/**
 * Used / remaining display preference. Colours always follow the used
 * percentage; only the number and the bar length change with the mode.
 */
/** Which quantity the chip and panel show. */
export type UsageViewMode = 'used' | 'remaining';
/** localStorage key of the per-device preference. */
export declare const VIEW_MODE_STORAGE_KEY = "ocgo-usage:view-mode";
/** Default mode: how much has been used. */
export declare const DEFAULT_VIEW_MODE: UsageViewMode;
/** Parse a stored value; anything unknown falls back to the default. */
export declare function parseViewMode(value: unknown): UsageViewMode;
/** Read the saved mode. Storage may be unavailable (privacy modes). */
export declare function readViewMode(): UsageViewMode;
/** Persist the mode, ignoring storage failures. */
export declare function writeViewMode(mode: UsageViewMode): void;
/** The other mode. */
export declare function otherViewMode(mode: UsageViewMode): UsageViewMode;
/**
 * The percentage to display (0..100, integer).
 * @param used - used percentage of the window.
 * @param mode - the active display mode.
 * @param limited - a rate-limited window has nothing left.
 */
export declare function displayPercent(used: number, mode: UsageViewMode, limited?: boolean): number;
//# sourceMappingURL=view-mode.d.ts.map