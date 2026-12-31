/**
 * Pure failure classification and dock-entry view state.
 * @module @koco-co/dsh-ocgo-usage/client/state
 */
import type { OcgoUsageView, UsageWindow } from '../types.ts';
/** One failed usage read. */
export interface UsageFailure {
    readonly code: string;
    readonly message?: string;
}
/** Failure codes that mean the opencode-go key must be configured or fixed. */
export declare function isAuthFailure(code: string): boolean;
/** Normalize an error thrown by a client request into a host-style failure. */
export declare function toUsageFailure(error: unknown): UsageFailure;
/** The mutually exclusive display states of the dock entry. */
export type DockViewState = {
    readonly kind: 'hidden';
} | {
    readonly kind: 'loading';
} | {
    readonly kind: 'auth';
    readonly failure: UsageFailure;
} | {
    readonly kind: 'error';
    readonly failure: UsageFailure | null;
} | {
    readonly kind: 'empty';
} | {
    readonly kind: 'ready';
    readonly data: OcgoUsageView;
    readonly windows: readonly UsageWindow[];
};
/** Decide which dock-entry view to show for the current snapshot and request state. */
export declare function resolveDockView(input: {
    readonly visible: boolean;
    readonly loading: boolean;
    readonly data: OcgoUsageView | null;
    readonly failure: UsageFailure | null;
    readonly windows: readonly UsageWindow[];
}): DockViewState;
//# sourceMappingURL=state.d.ts.map