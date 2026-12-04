/**
 * Configuration loader for @koco-co/dsh-ocgo-usage
 *
 * Priority for the API key: manual override in `$DSH_HOME/ocgo-usage.json` >
 * the DSH-stored `OPENCODE_GO_API_KEY` credential (resolved by the service,
 * not this module). Base URL / cache TTL / timeout accept env overrides:
 * `OPENCODE_GO_BASE_URL`, `OPENCODE_GO_CACHE_TTL`, `OPENCODE_GO_TIMEOUT_MS`.
 *
 * The API key is NEVER logged. The browser config editor reads only a masked
 * tail and writes the manual override back through {@link writeConfigFile}.
 * @module @koco-co/dsh-ocgo-usage/config
 */
import type { MaskedSecret, OcgoConfig } from './types.ts';
export declare const ENV_BASE_URL = "OPENCODE_GO_BASE_URL";
export declare const ENV_CACHE_TTL = "OPENCODE_GO_CACHE_TTL";
export declare const ENV_TIMEOUT_MS = "OPENCODE_GO_TIMEOUT_MS";
export declare const DEFAULT_BASE_URL = "https://opencode.ai";
export declare const DEFAULT_CACHE_TTL = 300;
export declare const DEFAULT_TIMEOUT_MS = 10000;
export declare const MIN_CACHE_TTL = 60;
export declare const MAX_CACHE_TTL = 3600;
/** Resolve the DSH home directory ($DSH_HOME or ~/.dsh). */
export declare function dshHome(): string;
/** Resolved location of the plugin config file. */
export declare function configFilePath(): string;
/**
 * Load and merge config from file + env vars.
 * Returns a fully resolved OcgoConfig; never throws.
 */
export declare function loadConfig(): OcgoConfig;
/** Mask the last 4 characters of a secret for the browser (full value when ≤ 4 chars). */
export declare function maskSecret(value: string | undefined): MaskedSecret;
/**
 * Write the manual API key into the config file (preserving baseUrl/ttl
 * fields), chmod 600, and return the masked manual field. Pass `null` or an
 * empty string to clear the override. Legacy cookie/workspaceID keys are
 * dropped. Never throws: a failed write returns the current masked state.
 */
export declare function writeConfigFile(partial: {
    apiKey?: string | null;
}): MaskedSecret;
//# sourceMappingURL=config.d.ts.map