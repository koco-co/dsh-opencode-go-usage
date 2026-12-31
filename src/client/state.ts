/**
 * Pure failure classification and dock-entry view state.
 * @module @koco-co/dsh-ocgo-usage/client/state
 */

import type { OcgoUsageView, UsageWindow } from '../types.ts'
import { OcgoRequestError } from './api.ts'

/** One failed usage read. */
export interface UsageFailure {
  readonly code: string
  readonly message?: string
}

/** Failure codes that mean the opencode-go key must be configured or fixed. */
export function isAuthFailure(code: string): boolean {
  return code === 'noconfig' || code === 'unauthorized' || code === 'http401' || code === 'http403'
}

/** Normalize an error thrown by a client request into a host-style failure. */
export function toUsageFailure(error: unknown): UsageFailure {
  if (error instanceof OcgoRequestError) {
    return error.message.length > 0
      ? { code: error.code, message: error.message }
      : { code: error.code }
  }
  return {
    code: 'fetch',
    message: error instanceof Error ? error.message : String(error),
  }
}

/** The mutually exclusive display states of the dock entry. */
export type DockViewState =
  | { readonly kind: 'hidden' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'auth'; readonly failure: UsageFailure }
  | { readonly kind: 'error'; readonly failure: UsageFailure | null }
  | { readonly kind: 'empty' }
  | {
      readonly kind: 'ready'
      readonly data: OcgoUsageView
      readonly windows: readonly UsageWindow[]
    }

/** Decide which dock-entry view to show for the current snapshot and request state. */
export function resolveDockView(input: {
  readonly visible: boolean
  readonly loading: boolean
  readonly data: OcgoUsageView | null
  readonly failure: UsageFailure | null
  readonly windows: readonly UsageWindow[]
}): DockViewState {
  const { visible, loading, data, failure, windows } = input
  if (!visible) return { kind: 'hidden' }
  if (loading && data === null && failure === null) return { kind: 'loading' }
  if (failure !== null && isAuthFailure(failure.code)) {
    return { kind: 'auth', failure }
  }
  if (data === null) return { kind: 'error', failure }
  if (windows.length === 0) return { kind: 'empty' }
  return { kind: 'ready', data, windows }
}
