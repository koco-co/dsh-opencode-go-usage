/**
 * @koco-co/dsh-ocgo-usage host half — mounts the usage service and its HTTP routes.
 *
 * The browser half (the `./client` entry) reads the three OpenCode Go usage
 * windows (rolling 5h / weekly / monthly) through the same-origin
 * `/api/ocgo-usage` JSON endpoints. The API key is resolved automatically from
 * the DSH-stored `OPENCODE_GO_API_KEY` credential (the key configured for the
 * built-in opencode-go model provider); a manual override written from the
 * chip's Set panel takes precedence.
 * @module @koco-co/dsh-ocgo-usage
 */

import { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-credentials'
import type {} from '@deepseek-ai/dsh-host-webserver'
import { resolveStoredApiKey } from './credentials.ts'
import { makeOcgoRoutes } from './routes.ts'
import { OcgoUsageService, type OcgoUsageConfig } from './service.ts'

export { OcgoUsageService } from './service.ts'
export type { ApiKeyState, OcgoUsageConfig, OcgoUsageServiceOptions } from './service.ts'
export type { OcgoUsageView } from './service.ts'
export { OCGO_API_PREFIX, makeOcgoRoutes } from './routes.ts'
export { loadConfig, maskSecret, configFilePath } from './config.ts'
export type {
  ApiKeySource,
  MaskedConfigView,
  MaskedSecret,
  NormalizedUsage,
  OcgoConfig,
  UsageWindow,
  UsageWindowKind,
  UsageStatus,
} from './types.ts'
export { resolveStoredApiKey, OPENCODE_GO_API_KEY_REF } from './credentials.ts'
export { fetchUsage, fetchViaApiKey, fromUsagePayload, UsageError, USAGE_PATH } from './api.ts'

/** Stable cordis plugin name (matches cordis.patch.yml insert id). */
export const name = 'ocgo-usage'

/** Services required before the usage service can answer. */
export const inject = ['webServer', 'credentials']

/** Register the usage service and its API routes on the context. */
export function apply(ctx: Context, config: OcgoUsageConfig = {}): void {
  const service = new OcgoUsageService(ctx, config, {
    resolveAutoKey: () => resolveStoredApiKey(ctx),
  })

  // The routes are registered while the plugin is enabled.
  const routes = makeOcgoRoutes(service)
  ctx.effect(() => {
    const disposers = routes.map((route) => ctx.webServer.register(route))
    return () => {
      for (const dispose of disposers) dispose()
    }
  }, 'ocgo-usage: routes')
}
