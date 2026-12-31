/**
 * Server-render smoke tests for the dock entry's visibility and loading shell.
 * Detailed fallback states are covered in `state.test.ts`.
 * @module @koco-co/dsh-ocgo-usage/client/OcgoDockEntry.test
 */

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { OcgoDockEntry, type OcgoDockEntryProps } from './OcgoDockEntry.tsx'

/** Render the component with a pass-through locale function and injected session face. */
function renderEntry(overrides: Partial<OcgoDockEntryProps>): string {
  const props = {
    t: (key: string) => key,
    ...overrides,
  } as unknown as OcgoDockEntryProps
  return renderToStaticMarkup(createElement(OcgoDockEntry, props))
}

function throwingProvider(): string | undefined {
  throw new Error('model directory unavailable')
}

describe('OcgoDockEntry', () => {
  it('renders nothing when the session provider is not opencode-go', () => {
    expect(renderEntry({ provider: () => 'deepseek-official' })).toBe('')
    expect(renderEntry({})).toBe('')
  })

  it('renders nothing when the injected provider throws', () => {
    expect(renderEntry({ provider: throwingProvider })).toBe('')
  })

  it('renders the stable loading chip on the first opencode-go render', () => {
    const html = renderEntry({ provider: () => 'opencode-go' })
    expect(html).toContain('data-testid="ocgo-chip-loading"')
    expect(html).toContain('role="status"')
    expect(html).toContain('aria-label="ocgo.loading"')
    expect(html).toContain('title="ocgo.loading"')
  })
})
