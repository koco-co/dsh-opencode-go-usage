/**
 * DSH credential seam for the OpenCode Go API key.
 *
 * DSH stores the key configured for the built-in `opencode-go` model provider
 * under the environment-style reference `OPENCODE_GO_API_KEY` (the profile
 * patch declares `apiKeyEnv: OPENCODE_GO_API_KEY`). The harness resolves that
 * reference through `ctx.credentials`, which layers the DSH credential store
 * and ambient sources; a plugin must not parse the credential file itself.
 *
 * A direct `OPENCODE_GO_API_KEY` environment variable is kept as a last
 * resort for setups that export it outside DSH.
 * @module @koco-co/dsh-ocgo-usage/credentials
 */
import type { Context } from '@deepseek-ai/cordis';
/** Reference name DSH uses for the opencode-go provider API key. */
export declare const OPENCODE_GO_API_KEY_REF = "OPENCODE_GO_API_KEY";
/**
 * Resolve the key the user already configured for opencode-go in DSH.
 * Returns undefined when no credential is stored and no env var is set.
 * @param ctx - the plugin context (must carry the `credentials` service).
 */
export declare function resolveStoredApiKey(ctx: Context): Promise<string | undefined>;
//# sourceMappingURL=credentials.d.ts.map