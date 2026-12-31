/**
 * The composer tool-row entry: the OpenCode Go usage readout, mounted in the
 * composer tool row (`conversation.input.right`) next to the model selector.
 *
 * The chip polls the host `/api/ocgo-usage` snapshot every 10 seconds while the
 * session's provider is `opencode-go` and refreshes on demand through
 * `/api/ocgo-usage/refresh`. Clicking the healthy chip opens a detached,
 * native-style usage panel above it. The panel uses the host's translucent
 * menu material, elevation and spacing tokens and is rendered into a document
 * portal so the composer's overflow cannot clip it.
 *
 * Missing or rejected keys never open a panel: the chip turns into
 * `API Key 未设置` and opens DSH Settings → Models instead. Temporary failures
 * show `查询失败` (or keep existing usage and briefly show `刷新失败`).
 * @module @koco-co/dsh-ocgo-usage/client/OcgoDockEntry
 */

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactElement,
} from 'react'
import { createPortal } from 'react-dom'
import { isDarkTheme, rampColor } from './ramp.ts'
import {
  VIEW_MODE_STORAGE_KEY,
  displayPercent,
  otherViewMode,
  readViewMode,
  writeViewMode,
} from './view-mode.ts'
import type { UsageViewMode } from './view-mode.ts'
import type { RampColor } from './ramp.ts'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client'
import { isOpenCodeGo } from '../provider.ts'
import type { OcgoUsageView, UsageWindow, UsageWindowKind } from '../types.ts'
import { ocgoApi } from './api.ts'
import { formatClock, formatDuration } from './format.ts'
import { describeFailure, type OcgoKey } from './locales.ts'
import { isAuthFailure, resolveDockView, toUsageFailure, type UsageFailure } from './state.ts'
import { usePanelPosition } from './usePanelPosition.ts'
import css from './ocgo.module.css'

export { formatDuration } from './format.ts'

/** Poll interval for the host usage snapshot. */
const POLL_MS = 10_000

/** How long a failed refresh message stays visible while old data is kept. */
const REFRESH_FAILED_MS = 3_000

/**
 * Short window labels shown inline in the chip. Kept language-independent
 * (5h / wk / mo) across all locales, matching compact duration units.
 */
const WINDOW_LABELS: Record<UsageWindowKind, string> = {
  rolling: '5h',
  weekly: 'wk',
  monthly: 'mo',
}

/** Full window labels shown in the usage panel. */
const WINDOW_TITLE_KEYS: Record<UsageWindowKind, OcgoKey> = {
  rolling: 'ocgo.rolling',
  weekly: 'ocgo.weekly',
  monthly: 'ocgo.monthly',
}

/** Composed props of the dock entry (runtime + locale + injected session/provider face). */
export type OcgoDockEntryProps = PropsRuntime<'conversation.input.right'> &
  PropsLocale<'ocgo'> & {
    dockSessionId?: string | undefined
    /** Live provider read from the composer model directory (synchronous). */
    provider?: () => string | undefined
    /** Subscribe to provider changes (model switches, catalog updates). */
    subscribeProvider?: (listener: () => void) => () => void
    /** Open DSH Settings on the model section (settingsNavigation service). */
    openModelsSettings?: (() => void) | undefined
  }

/** Observe the host's dark-theme body marker so ramp colours follow theme switches. */
function useDarkTheme(): boolean {
  const [dark, setDark] = useState(isDarkTheme)
  useEffect(() => {
    const sync = (): void => setDark(isDarkTheme())
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
    return () => observer.disconnect()
  }, [])
  return dark
}

/** The used/remaining preference, persisted per device and synced across tabs. */
function useViewMode(): [UsageViewMode, () => void] {
  const [mode, setMode] = useState<UsageViewMode>(readViewMode)
  useEffect(() => {
    const onStorage = (event: StorageEvent): void => {
      if (event.key === null || event.key === VIEW_MODE_STORAGE_KEY) setMode(readViewMode())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
  const toggle = useCallback(() => {
    setMode((current) => {
      const next = otherViewMode(current)
      writeViewMode(next)
      return next
    })
  }, [])
  return [mode, toggle]
}

/** The percentage shown for a window in the active mode. */
function shownPercent(window: UsageWindow, mode: UsageViewMode): number {
  return displayPercent(window.percent, mode, window.status === 'rate-limited')
}

/** Ramp colours of one window; rate-limited windows pin to the ramp end. */
function windowColor(window: UsageWindow, dark: boolean): RampColor {
  return rampColor(window.percent, dark, window.status === 'rate-limited')
}

/** The official OpenCode Go logo mark, inlined and themed via DSH label tokens. */
function OcgoLogo(): ReactElement {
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
      <path className={css.logoPrimary} d="M24 30H0V0H24V6H6V24H18V18H12V12H24V30Z" />
      <path className={css.logoMuted} d="M12 18H18V24H6V12H12V18Z" />
      <path className={css.logoMuted} d="M48 12V24H36V12H48Z" />
      <path className={css.logoPrimary} d="M54 30H30V0H54V30ZM36 24H48V6H36V24Z" />
    </svg>
  )
}

/** Render one window segment: compact `· 5h 23%`. */
function WindowSegment(props: {
  window: UsageWindow
  sep: string
  dark: boolean
  mode: UsageViewMode
}): ReactElement {
  const { window, sep, dark, mode } = props
  return (
    <span className={css.seg}>
      <span className={css.segSep}>{sep}</span>
      <span style={{ color: windowColor(window, dark).ink }}>
        {WINDOW_LABELS[window.kind]} {shownPercent(window, mode)}%
      </span>
    </span>
  )
}

/** Arc icon: filled = showing used quota, outlined = showing remaining. */
function ViewModeIcon(props: { mode: UsageViewMode }): ReactElement {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.2" />
      {props.mode === 'used' ? (
        <path d="M8 1.8A6.2 6.2 0 0 1 8 14.2Z" fill="currentColor" />
      ) : (
        <path
          d="M8 1.8A6.2 6.2 0 0 0 8 14.2"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

/** The native refresh artwork (16px outline icon). */
function RefreshIcon(props: { spinning: boolean }): ReactElement {
  return (
    <svg
      className={props.spinning ? css.iconSpinning : undefined}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        vectorEffect="non-scaling-stroke"
        d="M14.5001 8C14.5 9.28552 14.1188 10.5422 13.4045 11.611C12.6903 12.6799 11.6752 13.5129 10.4875 14.0049C9.29982 14.4968 7.99295 14.6255 6.73212 14.3747C5.4713 14.124 4.31314 13.505 3.4041 12.596C2.49514 11.687 1.87614 10.5288 1.62537 9.26798C1.37459 8.00716 1.50331 6.70028 1.99525 5.51261C2.48719 4.32494 3.32025 3.30981 4.3891 2.59557C5.45795 1.88134 6.71458 1.50008 8.0001 1.5C9.9001 1.5 11.7001 2.3 13.0001 3.6L14.5001 5.1"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        vectorEffect="non-scaling-stroke"
        d="M14.4999 1.5V5.1H10.8999"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * The OpenCode Go usage chip: polls the host snapshot, renders the three
 * windows inline, and opens a detached detail panel on click.
 * @param props - the composed dock entry props.
 */
export function OcgoDockEntry(props: OcgoDockEntryProps): ReactElement | null {
  const {
    t,
    provider: injectedProvider,
    subscribeProvider: injectedSubscribeProvider,
    openModelsSettings,
  } = props

  const [data, setData] = useState<OcgoUsageView | null>(null)
  const [failure, setFailure] = useState<UsageFailure | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showRefreshFailed, setShowRefreshFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const dark = useDarkTheme()
  const [mode, toggleMode] = useViewMode()
  const toggleLabel = t(mode === 'used' ? 'ocgo.showRemaining' : 'ocgo.showUsed')

  const wrapRef = useRef<HTMLSpanElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const backingRef = useRef<HTMLDivElement>(null)
  const dataRef = useRef<OcgoUsageView | null>(null)
  const requestSeqRef = useRef(0)
  const activeRequestsRef = useRef(0)
  const refreshingRef = useRef(false)
  const refreshFailedTimerRef = useRef<number | null>(null)

  // Visible only while the session's routed provider is opencode-go. Reading
  // the composer model directory (the same value the model seat renders) picks
  // up the shared catalog default that a brand-new session already shows, so
  // the chip appears before the first message. Subscribing to that store makes
  // model switches show or hide it immediately instead of on the next poll.
  const readProvider = useCallback((): string | undefined => {
    try {
      return injectedProvider?.()
    } catch {
      return undefined
    }
  }, [injectedProvider])
  const subscribeProvider = useCallback(
    (onStoreChange: () => void): (() => void) => {
      if (injectedSubscribeProvider === undefined) return () => {}
      try {
        return injectedSubscribeProvider(() => {
          // Close a panel left open for opencode-go when the user switches the
          // session to another provider, so switching back does not pop it open
          // unexpectedly.
          if (!isOpenCodeGo(readProvider())) setOpen(false)
          onStoreChange()
        })
      } catch {
        return () => {}
      }
    },
    [injectedSubscribeProvider, readProvider],
  )
  const provider = useSyncExternalStore(subscribeProvider, readProvider, readProvider)
  const visible = isOpenCodeGo(provider)

  const windows: UsageWindow[] =
    data === null
      ? []
      : [data.rolling, data.weekly, data.monthly].filter(
          (window): window is UsageWindow => window !== undefined,
        )
  const authFailure = failure !== null && isAuthFailure(failure.code)

  const clearRefreshFailed = useCallback((): void => {
    if (refreshFailedTimerRef.current !== null) {
      window.clearTimeout(refreshFailedTimerRef.current)
      refreshFailedTimerRef.current = null
    }
    setShowRefreshFailed(false)
  }, [])

  const flashRefreshFailed = useCallback((): void => {
    if (refreshFailedTimerRef.current !== null) {
      window.clearTimeout(refreshFailedTimerRef.current)
    }
    setShowRefreshFailed(true)
    refreshFailedTimerRef.current = window.setTimeout(() => {
      refreshFailedTimerRef.current = null
      setShowRefreshFailed(false)
    }, REFRESH_FAILED_MS)
  }, [])

  /**
   * Read one usage snapshot. A manual refresh bypasses the host cache; polling
   * is skipped while any manual request is in flight so it cannot supersede
   * the refresh or clear its spinner.
   */
  const load = useCallback(
    async (refresh: boolean): Promise<void> => {
      if (refresh) {
        if (refreshingRef.current) return
        refreshingRef.current = true
        setRefreshing(true)
      } else if (refreshingRef.current || activeRequestsRef.current > 0) {
        return
      }

      const seq = ++requestSeqRef.current
      activeRequestsRef.current += 1
      try {
        const next = await (refresh ? ocgoApi.refresh() : ocgoApi.view())
        if (seq !== requestSeqRef.current) return
        if (typeof next.error === 'string' && next.error.length > 0) {
          const nextFailure: UsageFailure = {
            code: next.error,
            ...(next.message !== undefined ? { message: next.message } : {}),
          }
          setFailure(nextFailure)
          if (isAuthFailure(next.error)) setOpen(false)
          if (isAuthFailure(next.error) || dataRef.current === null) clearRefreshFailed()
          else flashRefreshFailed()
          return
        }
        dataRef.current = next
        setData(next)
        setFailure(null)
        if (next.rolling === undefined && next.weekly === undefined && next.monthly === undefined) {
          setOpen(false)
        }
        clearRefreshFailed()
      } catch (error) {
        if (seq !== requestSeqRef.current) return
        const nextFailure = toUsageFailure(error)
        setFailure(nextFailure)
        if (isAuthFailure(nextFailure.code)) setOpen(false)
        if (dataRef.current !== null) flashRefreshFailed()
        else clearRefreshFailed()
      } finally {
        activeRequestsRef.current = Math.max(0, activeRequestsRef.current - 1)
        if (seq === requestSeqRef.current) {
          setLoading(false)
          if (refresh) {
            refreshingRef.current = false
            setRefreshing(false)
          }
        }
      }
    },
    [clearRefreshFailed, flashRefreshFailed],
  )

  // Poll only while the chip is visible. Returning to a visible tab refreshes
  // immediately instead of waiting for the next ten-second tick.
  useEffect(() => {
    if (!visible) return
    // `load` does not set React state before its first await (it only updates
    // in-flight refs), so this is the false-positive shape of the rule.
    // oxlint-disable-next-line react/set-state-in-effect
    void load(false)
    const timer = window.setInterval(() => {
      void load(false)
    }, POLL_MS)
    const onVisibility = (): void => {
      if (document.visibilityState === 'visible') void load(false)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [load, visible])

  // Invalidate in-flight work and clear the transient-failure timer on unmount.
  useEffect(() => {
    return () => {
      requestSeqRef.current += 1
      if (refreshFailedTimerRef.current !== null) {
        window.clearTimeout(refreshFailedTimerRef.current)
        refreshFailedTimerRef.current = null
      }
    }
  }, [])

  // Keep keyboard focus inside the open dialog. The trigger is focused again
  // explicitly on Escape; clicking outside returns focus to the page target.
  useEffect(() => {
    if (!open || !visible || authFailure || windows.length === 0) return
    menuRef.current?.focus({ preventScroll: true })
  }, [open, visible, authFailure, windows.length])

  // Modal-like dismissal: outside pointer presses and Escape close the panel.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as Node | null
      if (
        target !== null &&
        (wrapRef.current?.contains(target) || menuRef.current?.contains(target))
      ) {
        return
      }
      setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus({ preventScroll: true })
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [open])

  usePanelPosition({
    open,
    visible,
    authFailure,
    windowCount: windows.length,
    menuRef,
    triggerRef,
    backingRef,
  })

  const viewState = resolveDockView({ visible, loading, data, failure, windows })
  if (viewState.kind === 'hidden') return null

  // First read: keep the row stable with a quiet placeholder instead of
  // flashing an error or a missing-key chip before the host has answered.
  if (viewState.kind === 'loading') {
    return (
      <span
        className={`${css.wrap} ${css.chip} ${css.staticChip}`}
        role="status"
        aria-label={t('ocgo.loading')}
        title={t('ocgo.loading')}
        data-testid="ocgo-chip-loading"
      >
        <OcgoLogo />
        <span className={css.ellipsis} aria-hidden="true">
          …
        </span>
      </span>
    )
  }

  // Missing or rejected key: one click opens the model settings where the
  // opencode-go credential lives. There is no in-chip key editor any more.
  if (viewState.kind === 'auth') {
    return (
      <span className={css.wrap} data-testid="ocgo-chip-auth">
        <button
          type="button"
          className={css.chip}
          onClick={() => openModelsSettings?.()}
          title={t(
            viewState.failure.code === 'noconfig' ? 'ocgo.authTooltip' : 'ocgo.unauthorizedTooltip',
          )}
        >
          <OcgoLogo />
          <span>{t('ocgo.authMissing')}</span>
        </button>
      </span>
    )
  }

  // No usable snapshot: transient host/network errors retry immediately on
  // click while staying a compact chip (never an inline settings editor).
  if (viewState.kind === 'error') {
    const detail = describeFailure(viewState.failure, t)
    return (
      <button
        type="button"
        className={css.chip}
        onClick={() => {
          setLoading(true)
          void load(true)
        }}
        title={detail}
        aria-label={detail}
        data-testid="ocgo-chip-error"
      >
        <OcgoLogo />
        <span>{t('ocgo.error')}</span>
      </button>
    )
  }

  // No windows at all (e.g. a brand-new account): keep the legacy refreshable
  // unavailable state rather than opening an empty panel.
  if (viewState.kind === 'empty') {
    return (
      <button
        type="button"
        className={css.chip}
        onClick={() => {
          void load(true)
        }}
        disabled={refreshing}
        title={t('ocgo.refresh')}
        data-testid="ocgo-chip-empty"
      >
        <OcgoLogo /> <span>{t('ocgo.unavailable')}</span>
      </button>
    )
  }

  const sep = ` ${t('ocgo.sep')} `
  return (
    <span className={css.wrap} ref={wrapRef} data-testid="ocgo-chip">
      <button
        ref={triggerRef}
        type="button"
        className={open ? `${css.chip} ${css.chipOpen}` : css.chip}
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-haspopup="dialog"
        title={open ? t('ocgo.collapse') : t('ocgo.expand')}
      >
        <OcgoLogo />
        {windows.map((window) => (
          <WindowSegment key={window.kind} window={window} sep={sep} dark={dark} mode={mode} />
        ))}
        {showRefreshFailed && !open && (
          <span className={css.chipRefreshFailed} data-testid="ocgo-chip-refresh-failed">
            {t('ocgo.refreshFailed')}
          </span>
        )}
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

      {open &&
        !authFailure &&
        windows.length > 0 &&
        createPortal(
          <>
            <div
              ref={menuRef}
              id={panelId}
              role="dialog"
              aria-label={t('ocgo.menuLabel')}
              tabIndex={-1}
              className={css.menu}
              data-testid="ocgo-panel"
            >
              <div aria-hidden="true" className={css.material} />
              <div className={css.content}>
                <div className={css.rows}>
                  {windows.map((window) => {
                    const percent = shownPercent(window, mode)
                    const title = t(WINDOW_TITLE_KEYS[window.kind])
                    return (
                      <div
                        key={window.kind}
                        className={css.metric}
                        data-testid={`ocgo-row-${window.kind}`}
                      >
                        <div className={css.row}>
                          <span className={css.rowLabel}>{title}</span>
                          <span className={css.rowValue}>
                            <span
                              className={css.percent}
                              style={{ color: windowColor(window, dark).ink }}
                            >
                              {percent}%
                            </span>
                            <span className={css.reset}>
                              {t('ocgo.resetsIn', { duration: formatDuration(window.resetInSec) })}
                            </span>
                          </span>
                        </div>
                        <div
                          className={css.track}
                          role="progressbar"
                          aria-label={title}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={percent}
                        >
                          <div
                            className={css.fill}
                            style={{
                              width: `${percent}%`,
                              background: windowColor(window, dark).graphic,
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className={css.foot}>
                  <button
                    type="button"
                    className={css.iconButton}
                    onClick={toggleMode}
                    aria-label={toggleLabel}
                    aria-pressed={mode === 'remaining'}
                    title={toggleLabel}
                    data-testid="ocgo-view-toggle"
                  >
                    <ViewModeIcon mode={mode} />
                  </button>
                  <span className={css.feedback} aria-live="polite">
                    {showRefreshFailed && (
                      <span data-testid="ocgo-refresh-failed">{t('ocgo.refreshFailed')}</span>
                    )}
                  </span>
                  <span className={css.footRight}>
                    <button
                      type="button"
                      className={css.iconButton}
                      onClick={() => {
                        void load(true)
                      }}
                      disabled={refreshing}
                      aria-label={t('ocgo.refresh')}
                      aria-busy={refreshing}
                      title={t('ocgo.refresh')}
                      data-testid="ocgo-refresh"
                    >
                      <RefreshIcon spinning={refreshing} />
                    </button>
                    {viewState.data.updatedAt !== undefined && (
                      <span className={css.updated} data-testid="ocgo-updated">
                        {t('ocgo.fetchedAt', { time: formatClock(viewState.data.updatedAt) })}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>
            <div ref={backingRef} aria-hidden="true" className={css.backing} />
          </>,
          document.body,
        )}
    </span>
  )
}
