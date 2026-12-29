/**
 * The composer tool-row entry: the OpenCode Go usage readout, mounted in the
 * composer tool row (`conversation.input.right`) next to the model selector.
 * The chip polls the host `/api/ocgo-usage` endpoint for the three usage
 * windows (rolling 5h / weekly / monthly); clicking reveals per-window reset
 * countdowns, a Set editor (API key override + automatic DSH key status) and a
 * manual refresh. The API key itself is resolved by the host from the
 * `OPENCODE_GO_API_KEY` credential DSH already stores for the opencode-go
 * provider, so no cookie or workspace id is needed. In the error state,
 * clicking the chip opens the Set editor directly so a stale key can be
 * replaced in place.
 * @module @koco-co/dsh-ocgo-usage/client/OcgoDockEntry
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client'
import { isOpenCodeGo } from '../provider.ts'
import type { MaskedConfigView, OcgoUsageView, UsageWindow, UsageWindowKind } from '../types.ts'
import { NS, type OcgoKey } from './locales.ts'
import css from './ocgo.module.css'

/** Poll interval for the host usage snapshot. */
const POLL_MS = 10_000

/** The masked-prefix shown before the last-4 tail of a secret. */
const MASK = '••••'

/** Same-origin JSON fetch helper; surfaces the host's JSON error message. */
async function ocgoFetch<T>(path: string, init?: RequestInit): Promise<T> {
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
    throw new Error(message)
  }
  return (await response.json()) as T
}

/** The host usage API as the browser sees it (same-origin JSON endpoints). */
const ocgoApi = {
  view: () => ocgoFetch<OcgoUsageView>('/api/ocgo-usage'),
  refresh: () => ocgoFetch<OcgoUsageView>('/api/ocgo-usage/refresh'),
  config: () => ocgoFetch<MaskedConfigView>('/api/ocgo-usage/config'),
  writeConfig: (partial: { apiKey?: string | null }) =>
    ocgoFetch<MaskedConfigView>('/api/ocgo-usage/config', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(partial),
    }),
}

/** Composed props of the dock entry (runtime + locale + injected session/provider face). */
export type OcgoDockEntryProps = PropsRuntime<'conversation.input.right'> &
  PropsLocale<typeof NS> & {
    dockSessionId?: string | undefined
    /** Live provider read from the composer model directory (synchronous). */
    provider?: () => string | undefined
    /** Subscribe to provider changes (model switches, catalog updates). */
    subscribeProvider?: (listener: () => void) => () => void
  }

/** Short window label: 5h / wk / mo. */
const WINDOW_LABELS: Record<UsageWindowKind, string> = {
  rolling: '5h',
  weekly: 'wk',
  monthly: 'mo',
}

/** Full window label key for the detail panel. */
const WINDOW_TITLE_KEYS: Record<UsageWindowKind, OcgoKey> = {
  rolling: 'ocgo.rolling',
  weekly: 'ocgo.weekly',
  monthly: 'ocgo.monthly',
}

/**
 * Per-window warn/critical thresholds. The rolling 5h window recovers fastest,
 * so it turns orange/red earliest; the monthly window recovers slowest and
 * warns later. Below `warn` = green, `warn`–`critical` = orange, at/above
 * `critical` (or rate-limited) = red.
 */
export const WINDOW_THRESHOLDS: Record<UsageWindowKind, { warn: number; critical: number }> = {
  rolling: { warn: 50, critical: 80 },
  weekly: { warn: 65, critical: 85 },
  monthly: { warn: 80, critical: 90 },
}

/**
 * Format a duration (seconds) compactly: 45s / 23m / 5h 23m / 4d 6h.
 */
export function formatDuration(totalSec: number): string {
  if (totalSec < 60) return `${Math.max(0, Math.floor(totalSec))}s`
  if (totalSec < 3600) return `${Math.floor(totalSec / 60)}m`
  if (totalSec < 86400) {
    const h = Math.floor(totalSec / 3600)
    const m = Math.floor((totalSec % 3600) / 60)
    return m > 0 ? `${h}h ${m}m` : `${h}h`
  }
  const d = Math.floor(totalSec / 86400)
  const h = Math.floor((totalSec % 86400) / 3600)
  return h > 0 ? `${d}d ${h}h` : `${d}d`
}

/** Format an epoch-ms time as HH:MM. */
function formatClock(epochMs: number): string {
  const d = new Date(epochMs)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

/** The colour class of one window: green / orange / red. */
function severityClass(window: UsageWindow): string {
  const { warn, critical } = WINDOW_THRESHOLDS[window.kind]
  if (window.status === 'rate-limited' || window.percent >= critical) return css.segCrit
  if (window.percent >= warn) return css.segWarn
  return css.segOk
}

/** Detect dark mode via DSH body attribute. */
function useDarkMode(): boolean {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false
    return document.body.hasAttribute('data-ds-dark-theme')
  })
  useEffect(() => {
    const el = document.body
    if (!el) return
    const observer = new MutationObserver(() => {
      setDark(el.hasAttribute('data-ds-dark-theme'))
    })
    observer.observe(el, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
    return () => observer.disconnect()
  }, [])
  return dark
}

/** The official OpenCode Go logo mark, inlined to avoid extra asset requests. */
function OcgoLogo(): React.ReactElement {
  const dark = useDarkMode()
  if (dark) {
    return (
      <svg
        className={css.logo}
        width="22"
        height="12"
        viewBox="0 0 54 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="100%" height="100%" fill="#2c2c2e" />
        <path d="M24 30H0V0H24V6H6V24H18V18H12V12H24V30Z" fill="#e6edf3" />
        <path d="M12 18H18V24H6V12H12V18Z" fill="#646464" />
        <path d="M48 12V24H36V12H48Z" fill="#646464" />
        <path d="M54 30H30V0H54V30ZM36 24H48V6H36V24Z" fill="#e6edf3" />
      </svg>
    )
  }
  return (
    <svg
      className={css.logo}
      width="22"
      height="12"
      viewBox="0 0 54 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M24 30H0V0H24V6H6V24H18V18H12V12H24V30Z" fill="#211E1E" />
      <path d="M12 18H18V24H6V12H12V18Z" fill="#CFCECD" />
      <path d="M48 12V24H36V12H48Z" fill="#CFCECD" />
      <path d="M54 30H30V0H54V30ZM36 24H48V6H36V24Z" fill="#211E1E" />
    </svg>
  )
}

/** Render one window segment: compact `· 5h 23%`, full `· 5h 23% (3h 25m)`. */
function WindowSegment(props: {
  window: UsageWindow
  sep: string
  compact?: boolean
}): React.ReactElement {
  const { window, sep, compact = false } = props
  const cls = severityClass(window)
  return (
    <span className={css.seg}>
      <span className={css.segSep}>{sep}</span>
      <span className={cls}>
        {WINDOW_LABELS[window.kind]} {window.percent}%
        {!compact ? ` (${formatDuration(window.resetInSec)})` : ''}
      </span>
    </span>
  )
}

/** The masked display text for one secret field: `••••abcd`. */
function maskedText(secret: { set: boolean; tail: string } | undefined): string {
  if (secret === undefined || !secret.set || secret.tail.length === 0) return ''
  return `${MASK}${secret.tail}`
}

/** Which key source is active, as the editor explains it. */
function keySourceLine(config: MaskedConfigView | null, t: OcgoDockEntryProps['t']): string {
  if (config === null) return ''
  if (config.manual.set) return t('ocgo.manualActive', { tail: config.manual.tail })
  if (config.auto.set) return t('ocgo.autoFound', { tail: config.auto.tail })
  return t('ocgo.autoMissing')
}

/** The API-key editor shared by the error state and the Set panel. */
function KeyPanel(props: {
  config: MaskedConfigView | null
  draft: string
  saving: boolean
  error: string | null
  t: OcgoDockEntryProps['t']
  onDraft: (value: string) => void
  onSave: () => void
  onClear: () => void
}): React.ReactElement {
  const { config, draft, saving, error, t } = props
  return (
    <span className={css.setPanel}>
      <span className={css.setHint}>{keySourceLine(config, t)}</span>
      <label className={css.field}>
        <span className={css.fieldLabel}>{t('ocgo.apiKey')}</span>
        <input
          className={css.fieldInput}
          value={draft}
          placeholder="oc_sk_…"
          spellCheck={false}
          autoComplete="off"
          data-testid="ocgo-key-input"
          onChange={(event) => {
            props.onDraft(event.target.value)
          }}
          onFocus={(event) => {
            if (event.target.value.startsWith(MASK)) event.target.select()
          }}
        />
      </label>
      <span className={css.setHint}>{t('ocgo.apiKeyHint')}</span>
      {error !== null && (
        <span className={`${css.setHint} ${css.errorText}`} data-testid="ocgo-save-error">
          {t('ocgo.saveFailed', { message: error })}
        </span>
      )}
      <span className={css.foot}>
        {config?.manual.set ? (
          <button type="button" className={css.setBtn} onClick={props.onClear} disabled={saving}>
            {t('ocgo.clearManual')}
          </button>
        ) : (
          <span />
        )}
        <span className={css.footRight}>
          <button type="button" className={css.refreshBtn} onClick={props.onSave} disabled={saving}>
            {saving ? t('ocgo.saving') : t('ocgo.save')}
          </button>
        </span>
      </span>
      <span className={css.setHint}>{t('ocgo.setHint')}</span>
    </span>
  )
}

/**
 * The OpenCode Go usage chip: polls the host snapshot, renders the three
 * windows inline, and expands into a detail panel on click.
 * @param props - the composed dock entry props.
 */
export function OcgoDockEntry(props: OcgoDockEntryProps): React.ReactElement | null {
  const { provider: injectedProvider, subscribeProvider: injectedSubscribeProvider } = props
  const [view, setView] = useState<OcgoUsageView | null>(null)
  const [open, setOpen] = useState(false)
  // Panel mode: 'view' = windows + footer; 'set' = API-key editor.
  const [mode, setMode] = useState<'view' | 'set'>('view')
  const [config, setConfig] = useState<MaskedConfigView | null>(null)
  const [keyDraft, setKeyDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const inflightSave = useRef<Promise<boolean> | null>(null)

  // Visible only while the session's routed provider is opencode-go. Reading
  // the composer model directory (the same value the model seat renders) picks
  // up the shared catalog default that a brand-new session already shows, so
  // the chip appears before the first message. Subscribing to that store makes
  // model switches show or hide it immediately instead of on the next poll.
  const subscribeProvider = useCallback(
    (onStoreChange: () => void): (() => void) => {
      if (injectedSubscribeProvider === undefined) return () => {}
      try {
        return injectedSubscribeProvider(onStoreChange)
      } catch {
        return () => {}
      }
    },
    [injectedSubscribeProvider],
  )
  const readProvider = useCallback((): string | undefined => {
    try {
      return injectedProvider?.()
    } catch {
      return undefined
    }
  }, [injectedProvider])
  const provider = useSyncExternalStore(subscribeProvider, readProvider, () => undefined)
  const visible = isOpenCodeGo(provider)

  // One periodic tick: fetch the usage snapshot while the chip is visible.
  const pollNow = useCallback(() => {
    let live = true
    ocgoApi.view().then(
      (snapshot) => {
        if (live) setView(snapshot)
      },
      () => {
        if (live) setView(null)
      },
    )
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    if (!visible) return
    const cleanup = pollNow()
    const timer = window.setInterval(pollNow, POLL_MS)
    const onVisibility = (): void => {
      if (document.visibilityState === 'visible') pollNow()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cleanup()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [pollNow, visible])

  /** Load the masked config into the editor draft. */
  const loadConfig = useCallback(() => {
    ocgoApi.config().then(
      (snapshot) => {
        setConfig(snapshot)
        setKeyDraft(maskedText(snapshot.manual))
      },
      () => {
        // Editor still opens; the draft stays empty.
        setConfig(null)
        setKeyDraft('')
      },
    )
  }, [])

  /**
   * Validate and persist the API-key draft. Resolves true when the panel can
   * close (nothing to write, or the write succeeded) and false while the
   * error must stay visible. Concurrent calls share one request.
   */
  const saveConfig = useCallback((): Promise<boolean> => {
    if (inflightSave.current !== null) return inflightSave.current
    const current = config
    const draft = keyDraft.trim()
    // Opening the editor pre-fills the masked manual key; leaving it untouched
    // (or empty while no manual key exists) must not rewrite the file.
    const unchanged = current === null ? draft.length === 0 : draft === maskedText(current.manual)
    if (unchanged) {
      setSaveError(null)
      return Promise.resolve(true)
    }
    const body: { apiKey: string | null } = { apiKey: draft.length === 0 ? null : draft }
    setSaving(true)
    setSaveError(null)
    const promise = ocgoApi
      .writeConfig(body)
      .then((snapshot) => {
        setConfig(snapshot)
        setKeyDraft(maskedText(snapshot.manual))
        // The host invalidated its usage cache with the new key: re-read now.
        void Promise.resolve(pollNow())
        return true
      })
      .catch((error: unknown) => {
        setSaveError(error instanceof Error ? error.message : String(error))
        return false
      })
      .finally(() => {
        setSaving(false)
        inflightSave.current = null
      })
    inflightSave.current = promise
    return promise
  }, [config, keyDraft, pollNow])

  /** Save and close when the write succeeded; on failure keep the editor open. */
  const submit = useCallback((): void => {
    void saveConfig().then((ok) => {
      if (!ok) return
      setOpen(false)
      setMode('view')
      setSaveError(null)
    })
  }, [saveConfig])

  /** Remove the manual override, reverting to the automatic DSH key. */
  const clearManual = useCallback((): void => {
    if (inflightSave.current !== null) return
    setSaving(true)
    setSaveError(null)
    const promise = ocgoApi
      .writeConfig({ apiKey: null })
      .then((snapshot) => {
        setConfig(snapshot)
        setKeyDraft('')
        void Promise.resolve(pollNow())
        return true
      })
      .catch((error: unknown) => {
        setSaveError(error instanceof Error ? error.message : String(error))
        return false
      })
      .finally(() => {
        setSaving(false)
        inflightSave.current = null
      })
    inflightSave.current = promise
  }, [pollNow])

  /** Close the panel; in set mode this acts as confirm (save then close). */
  const closePanel = useCallback((): void => {
    if (mode === 'set') {
      submit()
      return
    }
    setOpen(false)
    setMode('view')
  }, [mode, submit])

  /** Open the editor (used by the Set button and the error chip). */
  const openSet = useCallback((): void => {
    setMode('set')
    setOpen(true)
    setSaveError(null)
    loadConfig()
  }, [loadConfig])

  // Close the detail panel when focus leaves the chip: any pointer press
  // outside the wrapper, or Escape. In set mode this CONFIRMS (saves).
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as Node | null
      if (target !== null && wrapRef.current !== null && !wrapRef.current.contains(target)) {
        closePanel()
      }
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') closePanel()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, closePanel])

  const refresh = (): void => {
    ocgoApi.refresh().then(
      (snapshot) => {
        setView(snapshot)
      },
      () => {
        // Ignore transport errors on manual refresh; the next poll resyncs.
      },
    )
  }

  const t = props.t
  const sep = ` ${t('ocgo.sep')} `

  // Hidden whenever the live provider is not opencode-go — the pi-ocgo-usage
  // behaviour: switching to e.g. DeepSeek official hides the chip within one
  // poll interval, so no other provider's user sees OpenCode Go numbers.
  if (!visible) return null

  const error =
    view === null
      ? { code: 'fetch' as const, message: t('ocgo.error', { code: 'fetch' }) }
      : view.error !== undefined
        ? { code: view.error, message: view.message ?? t('ocgo.error', { code: view.error }) }
        : null

  const keyPanel = (
    <KeyPanel
      config={config}
      draft={keyDraft}
      saving={saving}
      error={saveError}
      t={t}
      onDraft={setKeyDraft}
      onSave={submit}
      onClear={clearManual}
    />
  )

  // Error state: the chip opens the Set editor directly so a stale key can be
  // replaced in place; clicking outside (or Esc) confirms the write.
  if (error !== null) {
    return (
      <span className={css.wrap} ref={wrapRef} data-testid="ocgo-chip-error">
        <button
          type="button"
          className={open ? `${css.chip} ${css.chipOpen}` : css.chip}
          onClick={() => {
            if (open) closePanel()
            else openSet()
          }}
          title={`${error.message}\n${t('ocgo.set')}`}
        >
          <OcgoLogo /> &lt;err:{error.code}&gt;
        </button>
        {open && <span className={css.details}>{keyPanel}</span>}
      </span>
    )
  }

  // TS: after the error early-return, `view` is a non-null success snapshot.
  const snapshot = view as OcgoUsageView
  const windows: UsageWindow[] = [snapshot.rolling, snapshot.weekly, snapshot.monthly].filter(
    (w): w is UsageWindow => w !== undefined,
  )

  // No windows at all (e.g. brand-new account): show unavailable, refreshable.
  if (windows.length === 0) {
    return (
      <button
        type="button"
        className={css.chip}
        onClick={refresh}
        title={t('ocgo.refresh')}
        data-testid="ocgo-chip-empty"
      >
        <OcgoLogo /> {t('ocgo.unavailable')}
      </button>
    )
  }

  return (
    <span className={css.wrap} ref={wrapRef} data-testid="ocgo-chip">
      <button
        type="button"
        className={open ? `${css.chip} ${css.chipOpen}` : css.chip}
        onClick={() => {
          if (open) closePanel()
          else setOpen(true)
        }}
        title={open ? t('ocgo.collapse') : t('ocgo.expand')}
      >
        <OcgoLogo />
        {windows.map((w) => (
          <WindowSegment key={w.kind} window={w} sep={sep} compact />
        ))}
        <span
          className={open ? `${css.chevron} ${css.chevronOpen}` : css.chevron}
          aria-hidden="true"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path
              d="M3 4.5L6 7.5L9 4.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>
      {open && (
        <span className={css.details}>
          {mode === 'set' ? (
            keyPanel
          ) : (
            <>
              {windows.map((w) => (
                <span key={w.kind} className={css.window}>
                  <span className={css.windowLabel}>
                    {w.status === 'rate-limited'
                      ? t('ocgo.rateLimited')
                      : t(WINDOW_TITLE_KEYS[w.kind])}
                  </span>
                  <span className={css.windowValue}>
                    <span className={severityClass(w)}>{w.percent}%</span>
                    <span className={css.windowReset}>
                      {t('ocgo.resetsIn', { duration: formatDuration(w.resetInSec) })}
                    </span>
                  </span>
                </span>
              ))}
              <span className={css.foot}>
                <button type="button" className={css.setBtn} onClick={openSet}>
                  {t('ocgo.set')}
                </button>
                <span className={css.footRight}>
                  <button type="button" className={css.refreshBtn} onClick={refresh}>
                    {t('ocgo.refresh')}
                  </button>
                  {snapshot.updatedAt !== undefined && (
                    <span className={css.fetchedAt}>
                      {t('ocgo.fetchedAt', { time: formatClock(snapshot.updatedAt) })}
                    </span>
                  )}
                </span>
              </span>
            </>
          )}
        </span>
      )}
    </span>
  )
}
