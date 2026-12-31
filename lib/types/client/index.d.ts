/**
 * @koco-co/dsh-ocgo-usage browser half — registers the OpenCode Go usage chip into
 * the composer tool row (`conversation.input.right`, next to the model
 * selector) and reads the host's same-origin `/api/ocgo-usage` JSON endpoints:
 * poll the host snapshot (every 10 s),
 * refresh on demand. The chip shows the three usage windows (rolling 5h /
 * weekly / monthly) in a compact form and opens a detached native-style
 * overview. A missing or rejected key turns the chip into `API Key 未设置`
 * and its click jumps straight to DSH Settings → Models; there is no in-chip
 * key editor.
 *
 * Provider visibility is decided CLIENT-side from the live composer model
 * directory (`ctx.modelDirectories.directoryFor(sessionId).store`) — the same
 * value the composer model seat renders, including its fallback to the shared
 * model catalog default, so a brand-new session shows its chip immediately
 * instead of only after the first message. The store is subscribed to, so a
 * model switch shows or hides the chip right away. The chip renders nothing
 * while the current provider is not `opencode-go`, mirroring pi-ocgo-usage.
 * @module @koco-co/dsh-ocgo-usage/client
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import { type OcgoKey } from './locales.ts';
export { OCGO_PROVIDER } from '../provider.ts';
export { OcgoDockEntry, formatDuration } from './OcgoDockEntry.tsx';
export type { OcgoDockEntryProps } from './OcgoDockEntry.tsx';
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
    interface LocaleNamespaceMap {
        /** @koco-co/dsh-ocgo-usage chip copy. */
        ocgo: OcgoKey;
    }
}
/** Required services: slots for the composer tool-row entry, locale for the copy, sessions and the model directories for the live provider read. */
export declare const inject: string[];
/** The injected business face: the tool row's owning session plus a live provider read. */
export interface OcgoInjected {
    /** The session this dock entry renders for (slot inject factory arg). */
    dockSessionId: string | undefined;
    /**
     * Read the CURRENT model provider of the dock's session from the composer
     * model directory, which already applies the shared catalog default for a
     * session without an explicit selection. Undefined when the session is not
     * routable or the catalog has no default yet.
     */
    provider(): string | undefined;
    /** Subscribe to provider changes (model switches, catalog/credential updates). */
    subscribeProvider(listener: () => void): () => void;
    /** Open DSH Settings on the Models section where opencode-go's key lives. */
    openModelsSettings(): void;
}
/**
 * Register the usage chip into the composer tool row next to the model selector.
 * @param ctx - client root context.
 */
export declare function apply(ctx: ClientContext): void;
//# sourceMappingURL=index.d.ts.map