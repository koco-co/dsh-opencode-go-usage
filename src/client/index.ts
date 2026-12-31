/**
 * @koco-co/dsh-ocgo-usage browser half — registers the OpenCode Go usage chip into
 * the composer tool row (`conversation.input.right`, next to the model
 * selector) and reads the host's same-origin `/api/ocgo-usage` JSON endpoints:
 * poll the host snapshot (every 10 s),
 * refresh on demand. The chip shows the three usage windows (rolling 5h /
 * weekly / monthly) in a compact form and opens a detached native-style
 * overview. A missing or rejected key turns the chip into `API Key 未设置`
 * and its click jumps straight to DSH Settings → Models; there is no in-chip
 * key editor.
 *
 * Provider visibility is decided CLIENT-side from the live composer model
 * directory (`ctx.modelDirectories.directoryFor(sessionId).store`) — the same
 * value the composer model seat renders, including its fallback to the shared
 * model catalog default, so a brand-new session shows its chip immediately
 * instead of only after the first message. The store is subscribed to, so a
 * model switch shows or hides the chip right away. The chip renders nothing
 * while the current provider is not `opencode-go`, mirroring pi-ocgo-usage.
 * @module @koco-co/dsh-ocgo-usage/client
 */

import type { Context as ClientContext } from '@deepseek-ai/cordis'
// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
// Type-only: pulls the ui-renderer Context merge (ctx.slots).
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
// Type-only: pulls the ui-conversation SlotMap merge (the composer tool row entry).
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
// Type-only: pulls the model-selection Context merge (ctx.modelDirectories).
import type {} from '@deepseek-ai/dsh-client-ui-model-selection/client'
// Type-only: pulls the settings navigation Context merge (settingsNavigation).
import type {} from '@deepseek-ai/dsh-client-ui-settings-general/client'
// Type-only: pulls the session controller's Context merge (ctx.sessions).
import type {} from '@deepseek-ai/dsh-api-session-controller/client'
// Type-only: pulls the SessionStandardProps merge (sessionId: SessionId).
import type { ModelDirectory } from '@deepseek-ai/dsh-client-ui-model-selection/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
import { OcgoDockEntry } from './OcgoDockEntry.tsx'
import { en, zh, type OcgoKey } from './locales.ts'

export { OCGO_PROVIDER } from '../provider.ts'

export { OcgoDockEntry, formatDuration } from './OcgoDockEntry.tsx'
export type { OcgoDockEntryProps } from './OcgoDockEntry.tsx'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** @koco-co/dsh-ocgo-usage chip copy. */
    ocgo: OcgoKey
  }
}

/** Dictionary namespace owned by this plugin. */
const NS = 'ocgo'

/** Required services: slots for the composer tool-row entry, locale for the copy, sessions and the model directories for the live provider read. */
export const inject = ['slots', 'locale', 'sessions', 'modelDirectories']

/** The injected business face: the tool row's owning session plus a live provider read. */
export interface OcgoInjected {
  /** The session this dock entry renders for (slot inject factory arg). */
  dockSessionId: string | undefined
  /**
   * Read the CURRENT model provider of the dock's session from the composer
   * model directory, which already applies the shared catalog default for a
   * session without an explicit selection. Undefined when the session is not
   * routable or the catalog has no default yet.
   */
  provider(): string | undefined
  /** Subscribe to provider changes (model switches, catalog/credential updates). */
  subscribeProvider(listener: () => void): () => void
  /** Open DSH Settings on the Models section where opencode-go's key lives. */
  openModelsSettings(): void
}

/** Durable model-selection projection shape used as a fallback (owned by dsh-agent). */
interface ModelSelectionProjectionView {
  readonly next?: { readonly provider?: string } | undefined
}

/**
 * Register the usage chip into the composer tool row next to the model selector.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), '@koco-co/dsh-ocgo-usage: dictionaries')

  ctx.inject(['slots', 'conversation', 'sessions', 'modelDirectories'], (scope: ClientContext) => {
    scope.effect(
      () =>
        scope.slots.register(
          {
            name: 'conversation.input.right',
            id: 'ocgo-usage',
            order: 110,
            locale: NS,
            inject: (sessionId): OcgoInjected => {
              // The composer model seat renders from this per-session
              // directory; it falls back to the shared catalog default before
              // the session has an explicit selection — exactly the fresh
              // session case. Unknown/subaddressed sessions have no directory,
              // in which case the raw projection is the best available read.
              let directory: ModelDirectory | undefined
              try {
                directory = scope.modelDirectories.directoryFor(sessionId)
                // The seat also loads the catalog on mount; do the same so a
                // never-touched session still resolves the default provider.
                // A failed load is intentionally non-fatal: `provider()` below
                // still reads the directory snapshot and falls back to the
                // session projection, so the chip never depends on this load.
                void directory.load().catch(() => {})
              } catch {
                directory = undefined
              }
              return {
                dockSessionId: sessionId,
                provider: () => {
                  if (directory !== undefined) {
                    const current = directory.store.getSnapshot().current
                    if (current !== null) return current.provider
                  }
                  const binding = scope.sessions.binding(sessionId)
                  if (binding === undefined) return undefined
                  const value = binding.session.projections.faceOf('modelSelection').getSnapshot()
                  const projected = value as ModelSelectionProjectionView | undefined
                  return projected?.next?.provider
                },
                subscribeProvider: (listener) => {
                  if (directory === undefined) return () => {}
                  return directory.store.subscribe(listener)
                },
                openModelsSettings: () => {
                  try {
                    scope.get('settingsNavigation')?.open({ section: 'models' })
                  } catch {
                    // The settings dialog is core UI; if it is temporarily
                    // unavailable, the chip stays a non-throwing affordance.
                  }
                },
              }
            },
          },
          OcgoDockEntry,
        ),
      '@koco-co/dsh-ocgo-usage: chip registration',
    )
  })
}
