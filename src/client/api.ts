/**
 * Browser-side client for the plugin's same-origin usage routes.
 * @module @koco-co/dsh-ocgo-usage/client/api
 */

import type { OcgoUsageView } from '../types.ts'

/** A failed browser request, carrying a host-style error code for localization. */
export class OcgoRequestError extends Error {
  override readonly name = 'OcgoRequestError'
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message)
  }
}

/**
 * Same-origin JSON fetch helper. Non-2xx responses become `http<status>`
 * errors; a malformed success body becomes `invalid`. Rejected fetches stay
 * native errors so callers can classify them as network failures.
 */
export async function ocgoFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init)
  if (!response.ok) {
    let message = `ocgo-usage ${path} failed: ${response.status}`
    try {
      const body = (await response.json()) as { message?: unknown; error?: unknown }
      if (typeof body.message === 'string' && body.message.length > 0) message = body.message
      else if (typeof body.error === 'string') message = body.error
    } catch {
      // Non-JSON error body: keep the status message.
    }
    throw new OcgoRequestError(message, `http${response.status}`)
  }
  try {
    return (await response.json()) as T
  } catch {
    throw new OcgoRequestError(`ocgo-usage ${path} returned invalid JSON`, 'invalid')
  }
}

/** The host usage API as the browser sees it (same-origin JSON endpoints). */
export const ocgoApi = {
  view: () => ocgoFetch<OcgoUsageView>('/api/ocgo-usage'),
  refresh: () => ocgoFetch<OcgoUsageView>('/api/ocgo-usage/refresh'),
}
