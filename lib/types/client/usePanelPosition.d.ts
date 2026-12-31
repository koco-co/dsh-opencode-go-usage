/**
 * Portal positioning for the detached usage panel.
 * @module @koco-co/dsh-ocgo-usage/client/usePanelPosition
 */
import { type RefObject } from 'react';
/** Inputs that decide when the detached panel needs repositioning. */
export interface PanelPositionOptions {
    readonly open: boolean;
    readonly visible: boolean;
    readonly authFailure: boolean;
    readonly windowCount: number;
    readonly menuRef: RefObject<HTMLDivElement | null>;
    readonly triggerRef: RefObject<HTMLButtonElement | null>;
    readonly backingRef: RefObject<HTMLDivElement | null>;
}
/**
 * Position the portal above the trigger, right-aligned, and flip below when
 * there is not enough room above. Tracks viewport and content-size changes
 * the same way the native anchor-positioned model menu does.
 */
export declare function usePanelPosition({ open, visible, authFailure, windowCount, menuRef, triggerRef, backingRef, }: PanelPositionOptions): void;
//# sourceMappingURL=usePanelPosition.d.ts.map