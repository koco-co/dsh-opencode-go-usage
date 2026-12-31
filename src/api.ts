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

import type { NormalizedUsage, OcgoConfig, UsageWindow, UsageWindowKind } from './types.ts'

/** Path of the API-key usage endpoint, relative to the configured base URL. */
export const USAGE_PATH = '/zen/go/v1/usage'

/** The three windows the endpoint is expected to report. */
const WINDOW_KINDS: readonly UsageWindowKind[] = ['rolling', 'weekly', 'monthly']

// ============================================================================
// Errors
// ============================================================================

/** Error thrown by the HTTP / parsing layer; carries a short code for the UI. */
export class UsageError extends Error {
  override readonly name = 'UsageError'
  constructor(
    message: string,
    public readonly code: string,
    options?: ErrorOptions,
  ) {
    super(message, options)
  }
}

// ============================================================================
// HTTP wrapper
// ============================================================================

/** JSON fetch with structured errors (API-key path). */
async function safeFetchJson(
  url: string,
  headers: Record<string, string>,
  timeoutMs: number,
): Promise<unknown> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
    })
    if (!res.ok) {
      throw httpError(res.status, url)
    }
    try {
      return (await res.json()) as unknown
    } catch (cause) {
      throw new UsageError('Usage endpoint returned invalid JSON', 'invalid', { cause })
    }
  } catch (e) {
    if (e instanceof UsageError) throw e
    if (e instanceof Error && e.name === 'AbortError') {
      throw new UsageError(`Request timed out after ${timeoutMs}ms`, 'timeout', { cause: e })
    }
    throw new UsageError(String(e instanceof Error ? e.message : e), 'fetch', { cause: e })
  } finally {
    clearTimeout(timer)
  }
}

/** Map an HTTP status to a stable, browser-safe error code. */
function httpError(status: number, url: string): UsageError {
  if (status === 401 || status === 403) {
    return new UsageError(
      `API key was rejected (HTTP ${status}); check the opencode-go key in DSH settings`,
      'unauthorized',
    )
  }
  if (status === 404) {
    return new UsageError(`Usage endpoint not found (HTTP 404 for ${sanitizeUrl(url)})`, 'notfound')
  }
  if (status === 429) {
    return new UsageError('OpenCode rate-limited the usage query (HTTP 429)', 'ratelimited')
  }
  return new UsageError(`HTTP ${status} for ${sanitizeUrl(url)}`, `http${status}`)
}

/** Strip query params from a URL for safe error messages. */
function sanitizeUrl(url: string): string {
  try {
    const u = new URL(url)
    return `${u.protocol}//${u.host}${u.pathname}`
  } catch {
    return url
  }
}

// ============================================================================
// API-key path: GET /zen/go/v1/usage
// ============================================================================

/** Fetch usage through the API-key path. Throws UsageError on any failure. */
export async function fetchViaApiKey(
  apiKey: string,
  cfg: OcgoConfig,
  now = Date.now(),
): Promise<Omit<NormalizedUsage, 'updatedAt'>> {
  if (!apiKey) {
    throw new UsageError('No API key: configure opencode-go in DSH Settings → Models', 'noconfig')
  }
  const base = cfg.baseUrl.replace(/\/+$/, '')
  const payload = await safeFetchJson(
    `${base}${USAGE_PATH}`,
    {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
    },
    cfg.timeoutMs,
  )
  return fromUsagePayload(payload, now)
}

/** The raw API window shape (only the fields this plugin reads). */
interface ApiUsageWindow {
  readonly status?: unknown
  readonly percent?: unknown
  readonly resetsAt?: unknown
}

/** Normalize the API response body into the shared usage shape. */
export function fromUsagePayload(
  payload: unknown,
  now = Date.now(),
): Omit<NormalizedUsage, 'updatedAt'> {
  const usage = (payload as { usage?: unknown } | null | undefined)?.usage
  if (usage === null || typeof usage !== 'object') {
    throw new UsageError('Unexpected usage response: missing `usage` object', 'invalid')
  }
  const windows = usage as Record<string, unknown>
  const result: {
    rolling?: UsageWindow
    weekly?: UsageWindow
    monthly?: UsageWindow
  } = {}

  for (const kind of WINDOW_KINDS) {
    const raw = windows[kind]
    if (raw === null || typeof raw !== 'object') continue
    const window = raw as ApiUsageWindow
    const percentRaw = Number(window.percent)
    if (!Number.isFinite(percentRaw)) continue
    const percent = clampPercent(percentRaw)
    const resetInSec = resetInSeconds(window.resetsAt, now)
    result[kind] = {
      kind,
      percent,
      resetInSec,
      status: percent >= 100 ? 'rate-limited' : 'ok',
    }
  }

  if (result.rolling === undefined && result.weekly === undefined && result.monthly === undefined) {
    throw new UsageError('Usage response contained no readable windows', 'invalid')
  }
  return result
}

/** Seconds from `now` until an ISO `resetsAt` (0 when absent/unparseable). */
function resetInSeconds(value: unknown, now: number): number {
  if (typeof value !== 'string' || value.length === 0) return 0
  const at = Date.parse(value)
  if (!Number.isFinite(at)) return 0
  return Math.max(0, Math.round((at - now) / 1000))
}

// ============================================================================
// Orchestrator
// ============================================================================

/** Fetch usage with the resolved API key and stamp the fetch timestamp. */
export async function fetchUsage(
  apiKey: string,
  cfg: OcgoConfig,
  now = Date.now(),
): Promise<NormalizedUsage> {
  const data = await fetchViaApiKey(apiKey, cfg, now)
  return { ...data, updatedAt: now }
}

// ============================================================================
// Internal helpers
// ============================================================================

function clampPercent(n: number): number {
  return Math.max(0, Math.min(100, Math.floor(n)))
}
