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
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { UsageWindowKind } from '../types.ts';
import { NS } from './locales.ts';
/** Composed props of the dock entry (runtime + locale + injected session/provider face). */
export type OcgoDockEntryProps = PropsRuntime<'conversation.input.right'> & PropsLocale<typeof NS> & {
    dockSessionId?: string | undefined;
    /** Live provider read from the composer model directory (synchronous). */
    provider?: () => string | undefined;
    /** Subscribe to provider changes (model switches, catalog updates). */
    subscribeProvider?: (listener: () => void) => () => void;
};
/**
 * Per-window warn/critical thresholds. The rolling 5h window recovers fastest,
 * so it turns orange/red earliest; the monthly window recovers slowest and
 * warns later. Below `warn` = green, `warn`–`critical` = orange, at/above
 * `critical` (or rate-limited) = red.
 */
export declare const WINDOW_THRESHOLDS: Record<UsageWindowKind, {
    warn: number;
    critical: number;
}>;
/**
 * Format a duration (seconds) compactly: 45s / 23m / 5h 23m / 4d 6h.
 */
export declare function formatDuration(totalSec: number): string;
/**
 * The OpenCode Go usage chip: polls the host snapshot, renders the three
 * windows inline, and expands into a detail panel on click.
 * @param props - the composed dock entry props.
 */
export declare function OcgoDockEntry(props: OcgoDockEntryProps): React.ReactElement | null;
//# sourceMappingURL=OcgoDockEntry.d.ts.map