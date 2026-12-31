/**
 * Usage colour ramp, ported from the dsh-claude-style "default green-orange-red"
 * context occupancy ramp so quota colours match the context ring exactly:
 * three stops at 40 / 62 / 80 %, OKLCH interpolation between stops, a separate
 * light/dark stop set, and a readable ink derived from the graphic colour.
 */
/** One ramp stop: percentage position and its colour. */
interface RampStop {
    readonly at: number;
    readonly color: string;
}
/** Light-theme default stops (green -> orange -> red). */
export declare const RAMP_LIGHT: readonly RampStop[];
/** Dark-theme default stops. */
export declare const RAMP_DARK: readonly RampStop[];
/** The resolved colours of one ramp position. */
export interface RampColor {
    /** Colour for graphics such as the progress fill. */
    readonly graphic: string;
    /** Contrast-safe colour for text. */
    readonly ink: string;
}
/** Interpolate two hex colours in OKLCH (shortest hue arc). */
export declare function interpolateOklchHex(from: string, to: string, t: number): string;
/** Derive a text colour with enough contrast against the composer background. */
export declare function readableInk(hex: string, dark: boolean): string;
/**
 * Resolve the graphic colour at a percentage: below the first stop and above
 * the last stop the end colours hold; between stops it blends in OKLCH.
 */
export declare function graphicAt(percent: number, stops: readonly RampStop[]): string;
/**
 * Colours for a usage percentage.
 * @param percent - 0..100 usage.
 * @param dark - whether the host theme is dark.
 * @param limited - rate-limited windows pin to the ramp's end colour.
 */
export declare function rampColor(percent: number, dark: boolean, limited?: boolean): RampColor;
/** Whether the host is currently in its dark theme (host-owned body marker). */
export declare function isDarkTheme(): boolean;
export {};
//# sourceMappingURL=ramp.d.ts.map