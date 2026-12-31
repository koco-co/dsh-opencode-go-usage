/**
 * Usage colour ramp, ported from the dsh-claude-style "default green-orange-red"
 * context occupancy ramp so quota colours match the context ring exactly:
 * three stops at 40 / 62 / 80 %, OKLCH interpolation between stops, a separate
 * light/dark stop set, and a readable ink derived from the graphic colour.
 */

/** One ramp stop: percentage position and its colour. */
interface RampStop {
  readonly at: number
  readonly color: string
}

/** Light-theme default stops (green -> orange -> red). */
export const RAMP_LIGHT: readonly RampStop[] = [
  { at: 40, color: '#46784e' },
  { at: 62, color: '#af784e' },
  { at: 80, color: '#af514d' },
]

/** Dark-theme default stops. */
export const RAMP_DARK: readonly RampStop[] = [
  { at: 40, color: '#6faf73' },
  { at: 62, color: '#cb936c' },
  { at: 80, color: '#d5746a' },
]

/** Minimum contrast of the ink against the composer background. */
const INK_CONTRAST = 3.5
const INK_ON_DARK = '#191919'
const INK_ON_LIGHT = '#faf9f5'
/** Chroma below this is treated as achromatic (hue is meaningless). */
const CHROMA_EPSILON = 0.005

interface Oklch {
  l: number
  c: number
  h: number
}

/** The resolved colours of one ramp position. */
export interface RampColor {
  /** Colour for graphics such as the progress fill. */
  readonly graphic: string
  /** Contrast-safe colour for text. */
  readonly ink: string
}

function linearChannel(hex: string, offset: number): number {
  const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string): number {
  const r = linearChannel(hex, 1)
  const g = linearChannel(hex, 3)
  const b = linearChannel(hex, 5)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

function toOklch(hex: string): Oklch {
  const r = linearChannel(hex, 1)
  const g = linearChannel(hex, 3)
  const b = linearChannel(hex, 5)
  const lc = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const mc = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const sc = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const l = 0.2104542553 * lc + 0.793617785 * mc - 0.0040720468 * sc
  const a = 1.9779984951 * lc - 2.428592205 * mc + 0.4505937099 * sc
  const bb = 0.0259040371 * lc + 0.7827717662 * mc - 0.808675766 * sc
  const c = Math.hypot(a, bb)
  if ((r === g && g === b) || c < 1e-6) return { l, c: 0, h: 0 }
  return { l, c, h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 }
}

function fromOklch(l: number, c: number, h: number): string {
  const rad = (h * Math.PI) / 180
  const a = c * Math.cos(rad)
  const b = c * Math.sin(rad)
  const lc = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const mc = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const sc = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  const channels = [
    4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
    -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
    -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc,
  ]
  const hex = channels.map((channel) => {
    const clamped = Math.min(1, Math.max(0, channel))
    const encoded = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055
    return Math.round(encoded * 255)
      .toString(16)
      .padStart(2, '0')
  })
  return `#${hex.join('')}`
}

/** Interpolate two hex colours in OKLCH (shortest hue arc). */
export function interpolateOklchHex(from: string, to: string, t: number): string {
  if (t <= 0) return from.toLowerCase()
  if (t >= 1) return to.toLowerCase()
  const a = toOklch(from)
  const b = toOklch(to)
  let hue = 0
  if (a.c >= CHROMA_EPSILON && b.c >= CHROMA_EPSILON) {
    const delta = ((b.h - a.h + 540) % 360) - 180
    hue = (a.h + delta * t + 360) % 360
  } else if (a.c >= CHROMA_EPSILON) hue = a.h
  else if (b.c >= CHROMA_EPSILON) hue = b.h
  return fromOklch(a.l + (b.l - a.l) * t, a.c + (b.c - a.c) * t, hue)
}

/** Derive a text colour with enough contrast against the composer background. */
export function readableInk(hex: string, dark: boolean): string {
  const color = hex.toLowerCase()
  const background = dark ? INK_ON_DARK : INK_ON_LIGHT
  if (contrast(color, background) >= INK_CONTRAST) return color
  const { l, c, h } = toOklch(color)
  let lo = dark ? l : 0
  let hi = dark ? 1 : l
  let best = dark ? '#ffffff' : '#000000'
  for (let i = 0; i < 14; i += 1) {
    const mid = (lo + hi) / 2
    const chroma = dark ? c : c * (l > 0.01 ? mid / l : 1)
    const candidate = fromOklch(mid, chroma, h)
    if (contrast(candidate, background) >= INK_CONTRAST) {
      best = candidate
      if (dark) hi = mid
      else lo = mid
    } else if (dark) lo = mid
    else hi = mid
  }
  return best
}

/**
 * Resolve the graphic colour at a percentage: below the first stop and above
 * the last stop the end colours hold; between stops it blends in OKLCH.
 */
export function graphicAt(percent: number, stops: readonly RampStop[]): string {
  const first = stops[0]!
  const last = stops[stops.length - 1]!
  if (percent < first.at) return first.color
  if (percent >= last.at) return last.color
  let index = 0
  for (let i = 1; i < stops.length - 1; i += 1) if (percent >= stops[i]!.at) index = i
  const from = stops[index]!
  const to = stops[index + 1]!
  const t = to.at <= from.at ? 1 : (percent - from.at) / (to.at - from.at)
  return interpolateOklchHex(from.color, to.color, t)
}

/**
 * Colours for a usage percentage.
 * @param percent - 0..100 usage.
 * @param dark - whether the host theme is dark.
 * @param limited - rate-limited windows pin to the ramp's end colour.
 */
export function rampColor(percent: number, dark: boolean, limited = false): RampColor {
  const stops = dark ? RAMP_DARK : RAMP_LIGHT
  const value = limited ? 100 : Math.min(100, Math.max(0, Math.round(percent)))
  const graphic = graphicAt(value, stops)
  return { graphic, ink: readableInk(graphic, dark) }
}

/** Whether the host is currently in its dark theme (host-owned body marker). */
export function isDarkTheme(): boolean {
  return typeof document !== 'undefined' && document.body.hasAttribute('data-ds-dark-theme')
}
