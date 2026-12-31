/**
 * Compact formatting helpers for the usage chip and panel.
 * @module @koco-co/dsh-ocgo-usage/client/format
 */
/**
 * Format a duration (seconds) compactly: 45s / 23m / 5h 23m / 4d 6h.
 * The `s` / `m` / `h` / `d` units are intentionally language-independent
 * abbreviations, matching the compact inline labels in every locale.
 */
export declare function formatDuration(totalSec: number): string;
/** Format an epoch-ms time as HH:MM (language-independent clock format). */
export declare function formatClock(epochMs: number): string;
//# sourceMappingURL=format.d.ts.map