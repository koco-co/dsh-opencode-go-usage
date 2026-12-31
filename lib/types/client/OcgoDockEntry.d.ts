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
import { type ReactElement } from 'react';
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client';
export { formatDuration } from './format.ts';
/** Composed props of the dock entry (runtime + locale + injected session/provider face). */
export type OcgoDockEntryProps = PropsRuntime<'conversation.input.right'> & PropsLocale<'ocgo'> & {
    dockSessionId?: string | undefined;
    /** Live provider read from the composer model directory (synchronous). */
    provider?: () => string | undefined;
    /** Subscribe to provider changes (model switches, catalog updates). */
    subscribeProvider?: (listener: () => void) => () => void;
    /** Open DSH Settings on the model section (settingsNavigation service). */
    openModelsSettings?: (() => void) | undefined;
};
/**
 * The OpenCode Go usage chip: polls the host snapshot, renders the three
 * windows inline, and opens a detached detail panel on click.
 * @param props - the composed dock entry props.
 */
export declare function OcgoDockEntry(props: OcgoDockEntryProps): ReactElement | null;
//# sourceMappingURL=OcgoDockEntry.d.ts.map