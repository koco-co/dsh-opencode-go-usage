/**
 * @koco-co/dsh-ocgo-usage host service — the cached OpenCode Go usage read.
 *
 * Resolves the API key on every query (manual override > DSH credential),
 * fetches `/zen/go/v1/usage`, and caches the result so the browser readout can
 * poll without spamming opencode.ai.
 * @module @koco-co/dsh-ocgo-usage/service
 */

import { Context, Service } from '@deepseek-ai/cordis'
import { fetchUsage, fetchViaApiKey, UsageError } from './api.ts'
import { loadConfig, maskSecret } from './config.ts'
import type { ApiKeySource, MaskedConfigView, NormalizedUsage, OcgoUsageView } from './types.ts'

export type {
  NormalizedUsage,
  OcgoUsageView,
  UsageWindow,
  UsageWindowKind,
  UsageStatus,
} from './types.ts'

/** Plugin configuration. */
export interface OcgoUsageConfig {
  /** Master switch for the plugin (host routes + browser readout). */
  enabled?: boolean
}

/** Collaborators the service needs from the plugin entry point. */
export interface OcgoUsageServiceOptions {
  /** Resolve the key DSH stored for the opencode-go provider. */
  resolveAutoKey?: () => Promise<string | undefined>
}

/** The resolved key state: manual override and the automatic credential. */
export interface ApiKeyState {
  /** Manual override from $DSH_HOME/ocgo-usage.json. */
  readonly manual?: string
  /** Key resolved from DSH credentials / ambient env. */
  readonly auto?: string
  /** Which key a query uses (manual wins when both exist). */
  readonly source: ApiKeySource
}

/** After a failed fetch, skip further provider queries for this long. */
export const FAILURE_COOLDOWN_MS = 60_000

declare module '@deepseek-ai/cordis' {
  interface Context {
    ocgoUsage: OcgoUsageService
  }
}

/** Map a UsageError (or any error) to a browser-safe view. */
function errorView(error: unknown): OcgoUsageView {
  if (error instanceof UsageError) {
    return { error: error.code, message: error.message }
  }
  const message = error instanceof Error ? error.message : String(error)
  return { error: 'fetch', message }
}

/**
 * Cached OpenCode Go usage read. `view()` answers from a fresh cache,
 * otherwise queries the provider (deduped when concurrent). A failed query
 * enters a short cooldown so a broken key is not hammered by the poller.
 */
export class OcgoUsageService extends Service {
  private readonly enabled: boolean
  private readonly resolveAutoKey: () => Promise<string | undefined>
  private cached: NormalizedUsage | undefined
  private cachedAt = 0
  private failureUntilMs = 0
  private lastError: OcgoUsageView | undefined
  private inflight: Promise<OcgoUsageView> | undefined

  constructor(ctx: Context, config: OcgoUsageConfig = {}, options: OcgoUsageServiceOptions = {}) {
    super(ctx, 'ocgoUsage')
    this.enabled = config.enabled ?? true
    this.resolveAutoKey = options.resolveAutoKey ?? (async () => undefined)
  }

  /** Whether the service answers queries while enabled. */
  isEnabled(): boolean {
    return this.enabled
  }

  /** Cache TTL from the live config (seconds → ms). */
  private ttlMs(): number {
    return loadConfig().cacheTTL * 1000
  }

  /** Resolve both key sources; manual wins when both exist. */
  async keyState(): Promise<ApiKeyState> {
    const manual = loadConfig().apiKey
    let auto: string | undefined
    try {
      auto = await this.resolveAutoKey()
    } catch {
      auto = undefined
    }
    const source: ApiKeySource =
      manual !== undefined ? 'manual' : auto !== undefined ? 'auto' : 'none'
    return {
      ...(manual !== undefined ? { manual } : {}),
      ...(auto !== undefined ? { auto } : {}),
      source,
    }
  }

  /** Masked key view for the browser config editor. */
  async maskedConfig(): Promise<MaskedConfigView> {
    const state = await this.keyState()
    return {
      manual: maskSecret(state.manual),
      auto: maskSecret(state.auto),
      source: state.source,
    }
  }

  /**
   * Validate a candidate manual key by performing one usage read. Throws
   * UsageError (code `unauthorized` for a rejected key) on failure.
   */
  async validateApiKey(apiKey: string): Promise<void> {
    const key = apiKey.trim()
    if (key.length === 0) {
      throw new UsageError('API key must not be empty', 'noconfig')
    }
    await fetchViaApiKey(key, loadConfig())
  }

  /** RPC: most recent usage view. Returns the cached view when it is still
   * fresh, otherwise re-queries the provider (deduped when concurrent). */
  async view(): Promise<OcgoUsageView> {
    if (!this.enabled) return { error: 'disabled', message: 'The ocgo-usage plugin is disabled.' }
    const now = Date.now()
    if (this.cached !== undefined && now - this.cachedAt < this.ttlMs()) {
      return toView(this.cached)
    }
    // Failure cooldown: keep serving the last known error without a fetch.
    if (now < this.failureUntilMs) {
      return this.lastError ?? { error: 'fetch', message: 'Unknown failure' }
    }
    if (this.inflight !== undefined) return this.inflight
    this.inflight = this.query()
      .then((view) => {
        if (view.error === undefined) {
          // Success: remember the normalized payload for the cooldown window.
          this.lastError = undefined
        } else {
          this.lastError = view
          this.failureUntilMs = Date.now() + FAILURE_COOLDOWN_MS
        }
        return view
      })
      .finally(() => {
        this.inflight = undefined
      })
    return this.inflight
  }

  /** RPC: force a fresh provider query (bypasses the cache window). */
  async refresh(): Promise<OcgoUsageView> {
    if (!this.enabled) return { error: 'disabled', message: 'The ocgo-usage plugin is disabled.' }
    const view = await this.query()
    if (view.error === undefined) {
      this.lastError = undefined
      this.failureUntilMs = 0
    } else {
      this.lastError = view
      this.failureUntilMs = Date.now() + FAILURE_COOLDOWN_MS
    }
    return view
  }

  /**
   * Drop the cached usage, the failure cooldown, and the last error so the
   * next read re-queries with the freshly written key. Called after a config
   * edit.
   */
  invalidateCache(): void {
    this.cached = undefined
    this.cachedAt = 0
    this.failureUntilMs = 0
    this.lastError = undefined
  }

  private async query(): Promise<OcgoUsageView> {
    try {
      const state = await this.keyState()
      const key = state.manual ?? state.auto
      const data = await fetchUsage(key ?? '', loadConfig())
      this.cached = data
      this.cachedAt = Date.now()
      return toView(data)
    } catch (error) {
      return errorView(error)
    }
  }
}

/** Convert the internal normalized shape into the browser view. */
function toView(data: NormalizedUsage): OcgoUsageView {
  return {
    updatedAt: data.updatedAt,
    ...(data.rolling === undefined ? {} : { rolling: data.rolling }),
    ...(data.weekly === undefined ? {} : { weekly: data.weekly }),
    ...(data.monthly === undefined ? {} : { monthly: data.monthly }),
  }
}
