/**
 * Used / remaining display preference. Colours always follow the used
 * percentage; only the number and the bar length change with the mode.
 */

/** Which quantity the chip and panel show. */
export type UsageViewMode = 'used' | 'remaining'

/** localStorage key of the per-device preference. */
export const VIEW_MODE_STORAGE_KEY = 'ocgo-usage:view-mode'

/** Default mode: how much has been used. */
export const DEFAULT_VIEW_MODE: UsageViewMode = 'used'

/** Parse a stored value; anything unknown falls back to the default. */
export function parseViewMode(value: unknown): UsageViewMode {
  return value === 'remaining' ? 'remaining' : DEFAULT_VIEW_MODE
}

/** Read the saved mode. Storage may be unavailable (privacy modes). */
export function readViewMode(): UsageViewMode {
  try {
    return parseViewMode(window.localStorage.getItem(VIEW_MODE_STORAGE_KEY))
  } catch {
    return DEFAULT_VIEW_MODE
  }
}

/** Persist the mode, ignoring storage failures. */
export function writeViewMode(mode: UsageViewMode): void {
  try {
    window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode)
  } catch {
    // The preference then lasts only for this page load.
  }
}

/** The other mode. */
export function otherViewMode(mode: UsageViewMode): UsageViewMode {
  return mode === 'used' ? 'remaining' : 'used'
}

/**
 * The percentage to display (0..100, integer).
 * @param used - used percentage of the window.
 * @param mode - the active display mode.
 * @param limited - a rate-limited window has nothing left.
 */
export function displayPercent(used: number, mode: UsageViewMode, limited = false): number {
  const clamped = Math.min(100, Math.max(0, Math.round(used)))
  if (mode === 'used') return clamped
  return limited ? 0 : 100 - clamped
}
