/**
 * Configuration loader for @koco-co/dsh-ocgo-usage.
 *
 * The API key is resolved separately by the service from the credential DSH
 * stores for the opencode-go provider (see `./credentials.ts`). This module
 * only loads tuning options; base URL / cache TTL / timeout accept env
 * overrides: `OPENCODE_GO_BASE_URL`, `OPENCODE_GO_CACHE_TTL`,
 * `OPENCODE_GO_TIMEOUT_MS`, with `$DSH_HOME/ocgo-usage.json` as the fallback.
 * @module @koco-co/dsh-ocgo-usage/config
 */
import type { OcgoConfig } from './types.ts';
export declare const ENV_BASE_URL = "OPENCODE_GO_BASE_URL";
export declare const ENV_CACHE_TTL = "OPENCODE_GO_CACHE_TTL";
export declare const ENV_TIMEOUT_MS = "OPENCODE_GO_TIMEOUT_MS";
export declare const DEFAULT_BASE_URL = "https://opencode.ai";
export declare const DEFAULT_CACHE_TTL = 300;
export declare const DEFAULT_TIMEOUT_MS = 10000;
export declare const MIN_CACHE_TTL = 60;
export declare const MAX_CACHE_TTL = 3600;
export declare const MIN_TIMEOUT_MS = 1000;
/** Resolve the DSH home directory ($DSH_HOME or ~/.dsh). */
export declare function dshHome(): string;
/** Resolved location of the plugin config file. */
export declare function configFilePath(): string;
/**
 * Load and merge config from file + env vars.
 * Returns a fully resolved OcgoConfig; never throws.
 */
export declare function loadConfig(): OcgoConfig;
//# sourceMappingURL=config.d.ts.map