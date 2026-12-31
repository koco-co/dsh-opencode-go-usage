/**
 * Portal positioning for the detached usage panel.
 * @module @koco-co/dsh-ocgo-usage/client/usePanelPosition
 */

import { useLayoutEffect, type RefObject } from 'react'

/** Geometry of the detached usage panel, matching the native model menu. */
const PANEL_MIN_WIDTH = 240
const PANEL_MAX_WIDTH = 420
const PANEL_MAX_HEIGHT = 360
const PANEL_GAP = 8
const VIEWPORT_MARGIN = 12

/** Inputs that decide when the detached panel needs repositioning. */
export interface PanelPositionOptions {
  readonly open: boolean
  readonly visible: boolean
  readonly authFailure: boolean
  readonly windowCount: number
  readonly menuRef: RefObject<HTMLDivElement | null>
  readonly triggerRef: RefObject<HTMLButtonElement | null>
  readonly backingRef: RefObject<HTMLDivElement | null>
}

/**
 * Position the portal above the trigger, right-aligned, and flip below when
 * there is not enough room above. Tracks viewport and content-size changes
 * the same way the native anchor-positioned model menu does.
 */
export function usePanelPosition({
  open,
  visible,
  authFailure,
  windowCount,
  menuRef,
  triggerRef,
  backingRef,
}: PanelPositionOptions): void {
  useLayoutEffect(() => {
    if (!open || !visible || authFailure || windowCount === 0) return
    const menu = menuRef.current
    const trigger = triggerRef.current
    if (menu === null || trigger === null) return

    const place = (): void => {
      const backing = backingRef.current
      const rect = trigger.getBoundingClientRect()
      const vw = window.innerWidth
      const vh = window.innerHeight

      // Measure the natural content height with the cap lifted, then choose the
      // side with the most room (preferring above, like the native menu) and
      // clamp the card into the viewport.
      menu.style.maxHeight = 'none'
      menu.style.width = ''
      const naturalHeight = menu.offsetHeight
      const aboveMax = Math.min(
        PANEL_MAX_HEIGHT,
        Math.max(0, rect.top - PANEL_GAP - VIEWPORT_MARGIN),
      )
      const belowMax = Math.min(
        PANEL_MAX_HEIGHT,
        Math.max(0, vh - rect.bottom - PANEL_GAP - VIEWPORT_MARGIN),
      )
      const fitsAbove = naturalHeight <= aboveMax
      const fitsBelow = naturalHeight <= belowMax
      const side: 'top' | 'bottom' =
        fitsAbove || (!fitsBelow && aboveMax >= belowMax) ? 'top' : 'bottom'
      const maxHeight = Math.max(0, side === 'top' ? aboveMax : belowMax)
      const height = Math.min(naturalHeight, maxHeight, Math.max(0, vh - VIEWPORT_MARGIN * 2))
      const width = Math.min(
        Math.min(PANEL_MAX_WIDTH, Math.max(PANEL_MIN_WIDTH, menu.offsetWidth)),
        Math.max(0, vw - VIEWPORT_MARGIN * 2),
      )

      const left = Math.min(
        Math.max(rect.right - width, VIEWPORT_MARGIN),
        Math.max(VIEWPORT_MARGIN, vw - VIEWPORT_MARGIN - width),
      )
      const rawTop = side === 'top' ? rect.top - PANEL_GAP - height : rect.bottom + PANEL_GAP
      const top = Math.min(
        Math.max(rawTop, VIEWPORT_MARGIN),
        Math.max(VIEWPORT_MARGIN, vh - VIEWPORT_MARGIN - height),
      )

      menu.style.left = `${Math.round(left)}px`
      menu.style.top = `${Math.round(top)}px`
      menu.style.width = `${Math.round(width)}px`
      menu.style.maxHeight = `${Math.round(maxHeight)}px`
      menu.style.visibility = 'visible'
      menu.dataset.side = side

      if (backing !== null) {
        backing.style.left = `${Math.round(left)}px`
        backing.style.top = `${Math.round(top)}px`
        backing.style.width = `${Math.round(width)}px`
        backing.style.height = `${Math.max(0, menu.getBoundingClientRect().height)}px`
        backing.style.visibility = 'visible'
        backing.dataset.visible = 'true'
      }
    }

    place()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place)
    observer?.observe(menu)
    observer?.observe(trigger)
    window.addEventListener('resize', place)
    document.addEventListener('scroll', place, true)
    const viewport = window.visualViewport
    viewport?.addEventListener('resize', place)
    viewport?.addEventListener('scroll', place)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', place)
      document.removeEventListener('scroll', place, true)
      viewport?.removeEventListener('resize', place)
      viewport?.removeEventListener('scroll', place)
    }
  }, [open, visible, authFailure, windowCount, menuRef, triggerRef, backingRef])
}
