/**
 * @koco-co/dsh-ocgo-usage browser half — registers the OpenCode Go usage chip into
 * the composer tool row (`conversation.input.right`, next to the model
 * selector) and reads the host's same-origin `/api/ocgo-usage` JSON endpoints:
 * poll the host snapshot (every 10 s),
 * refresh on demand. The chip shows the three usage windows (rolling 5h /
 * weekly / monthly) in a compact form; while the host reports no usable data
 * (missing API key, rejected key, or provider failure) it renders a compact
 * `<err:code>` state whose click opens the API-key editor.
 *
 * Provider visibility is decided CLIENT-side from the live model selection:
 * the Session's `modelSelection` projection (the same Host-computed value the
 * composer model seat renders) is read through the client Session object
 * layer, so switching models via `/model` is reflected on the very next poll.
 * The chip renders nothing while the current provider is not `opencode-go`,
 * mirroring pi-ocgo-usage.
 * @module @koco-co/dsh-ocgo-usage/client
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import { type OcgoKey } from './locales.ts';
export { OCGO_PROVIDER } from '../provider.ts';
export { OcgoDockEntry, formatDuration } from './OcgoDockEntry.tsx';
export type { OcgoDockEntryProps } from './OcgoDockEntry.tsx';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** @koco-co/dsh-ocgo-usage chip copy. */
        ocgo: OcgoKey;
    }
}
/** Required services: slots for the composer tool-row entry, locale for the copy, sessions for the live model read. */
export declare const inject: string[];
/** The injected business face: the tool row's owning session plus a live provider read. */
export interface OcgoInjected {
    /** The session this dock entry renders for (slot inject factory arg). */
    dockSessionId: string | undefined;
    /**
     * Resolve the CURRENT model provider of the dock's session from the live
     * `modelSelection` Session projection. Undefined when the session has no
     * selection yet.
     */
    provider(): Promise<string | undefined>;
}
/**
 * Register the usage chip into the composer tool row next to the model selector.
 * @param ctx - client root context.
 */
export declare function apply(ctx: ClientContext): void;
//# sourceMappingURL=index.d.ts.map