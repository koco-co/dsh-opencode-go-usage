import { Service } from "@deepseek-ai/cordis";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
//#region src/credentials.ts
/** Reference name DSH uses for the opencode-go provider API key. */
const OPENCODE_GO_API_KEY_REF = "OPENCODE_GO_API_KEY";
/**
* Resolve the key the user already configured for opencode-go in DSH.
* Returns undefined when no credential is stored and no env var is set.
* @param ctx - the plugin context (must carry the `credentials` service).
*/
async function resolveStoredApiKey(ctx) {
	try {
		const value = (await ctx.credentials.resolve(OPENCODE_GO_API_KEY_REF))?.value.trim();
		if (value !== void 0 && value.length > 0) return value;
	} catch {}
	const ambient = process.env[OPENCODE_GO_API_KEY_REF]?.trim();
	return ambient !== void 0 && ambient.length > 0 ? ambient : void 0;
}
//#endregion
//#region src/routes.ts
/** Browser-facing base path of the usage API. */
const OCGO_API_PREFIX = "/api/ocgo-usage";
/** Write one JSON response. */
function json(res, status, body) {
	res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
	res.end(JSON.stringify(body));
}
/** Require the method or answer 405. */
function requireMethod(req, res, method) {
	if (req.method === method) return true;
	json(res, 405, {
		ok: false,
		error: "method-not-allowed"
	});
	return false;
}
/** Wrap one async usage read as a GET JSON route. */
function getRoute(path, run) {
	return {
		kind: "exact",
		path,
		handler: (req, res) => {
			if (!requireMethod(req, res, "GET")) return;
			Promise.resolve(run()).then((value) => json(res, 200, value), (error) => {
				json(res, 500, {
					ok: false,
					error: error instanceof Error ? error.message : String(error)
				});
			});
		}
	};
}
/** Build the full usage API route family for one service. */
function makeOcgoRoutes(service) {
	return [getRoute(OCGO_API_PREFIX, () => service.view()), getRoute(`${OCGO_API_PREFIX}/refresh`, () => service.refresh())];
}
//#endregion
//#region src/api.ts
/** Path of the API-key usage endpoint, relative to the configured base URL. */
const USAGE_PATH = "/zen/go/v1/usage";
/** The three windows the endpoint is expected to report. */
const WINDOW_KINDS = [
	"rolling",
	"weekly",
	"monthly"
];
/** Error thrown by the HTTP / parsing layer; carries a short code for the UI. */
var UsageError = class extends Error {
	code;
	name = "UsageError";
	constructor(message, code, options) {
		super(message, options);
		this.code = code;
	}
};
/** JSON fetch with structured errors (API-key path). */
async function safeFetchJson(url, headers, timeoutMs) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		const res = await fetch(url, {
			method: "GET",
			headers,
			signal: controller.signal
		});
		if (!res.ok) throw httpError(res.status, url);
		try {
			return await res.json();
		} catch (cause) {
			throw new UsageError("Usage endpoint returned invalid JSON", "invalid", { cause });
		}
	} catch (e) {
		if (e instanceof UsageError) throw e;
		if (e instanceof Error && e.name === "AbortError") throw new UsageError(`Request timed out after ${timeoutMs}ms`, "timeout", { cause: e });
		throw new UsageError(String(e instanceof Error ? e.message : e), "fetch", { cause: e });
	} finally {
		clearTimeout(timer);
	}
}
/** Map an HTTP status to a stable, browser-safe error code. */
function httpError(status, url) {
	if (status === 401 || status === 403) return new UsageError(`API key was rejected (HTTP ${status}); check the opencode-go key in DSH settings`, "unauthorized");
	if (status === 404) return new UsageError(`Usage endpoint not found (HTTP 404 for ${sanitizeUrl(url)})`, "notfound");
	if (status === 429) return new UsageError("OpenCode rate-limited the usage query (HTTP 429)", "ratelimited");
	return new UsageError(`HTTP ${status} for ${sanitizeUrl(url)}`, `http${status}`);
}
/** Strip query params from a URL for safe error messages. */
function sanitizeUrl(url) {
	try {
		const u = new URL(url);
		return `${u.protocol}//${u.host}${u.pathname}`;
	} catch {
		return url;
	}
}
/** Fetch usage through the API-key path. Throws UsageError on any failure. */
async function fetchViaApiKey(apiKey, cfg, now = Date.now()) {
	if (!apiKey) throw new UsageError("No API key: configure opencode-go in DSH Settings → Models", "noconfig");
	return fromUsagePayload(await safeFetchJson(`${cfg.baseUrl.replace(/\/+$/, "")}${USAGE_PATH}`, {
		Authorization: `Bearer ${apiKey}`,
		Accept: "application/json"
	}, cfg.timeoutMs), now);
}
/** Normalize the API response body into the shared usage shape. */
function fromUsagePayload(payload, now = Date.now()) {
	const usage = payload?.usage;
	if (usage === null || typeof usage !== "object") throw new UsageError("Unexpected usage response: missing `usage` object", "invalid");
	const windows = usage;
	const result = {};
	for (const kind of WINDOW_KINDS) {
		const raw = windows[kind];
		if (raw === null || typeof raw !== "object") continue;
		const window = raw;
		const percentRaw = Number(window.percent);
		if (!Number.isFinite(percentRaw)) continue;
		const percent = clampPercent(percentRaw);
		result[kind] = {
			kind,
			percent,
			resetInSec: resetInSeconds(window.resetsAt, now),
			status: percent >= 100 ? "rate-limited" : "ok"
		};
	}
	if (result.rolling === void 0 && result.weekly === void 0 && result.monthly === void 0) throw new UsageError("Usage response contained no readable windows", "invalid");
	return result;
}
/** Seconds from `now` until an ISO `resetsAt` (0 when absent/unparseable). */
function resetInSeconds(value, now) {
	if (typeof value !== "string" || value.length === 0) return 0;
	const at = Date.parse(value);
	if (!Number.isFinite(at)) return 0;
	return Math.max(0, Math.round((at - now) / 1e3));
}
/** Fetch usage with the resolved API key and stamp the fetch timestamp. */
async function fetchUsage(apiKey, cfg, now = Date.now()) {
	return {
		...await fetchViaApiKey(apiKey, cfg, now),
		updatedAt: now
	};
}
function clampPercent(n) {
	return Math.max(0, Math.min(100, Math.floor(n)));
}
const ENV_CACHE_TTL = "OPENCODE_GO_CACHE_TTL";
const ENV_TIMEOUT_MS = "OPENCODE_GO_TIMEOUT_MS";
const DEFAULT_TIMEOUT_MS = 1e4;
const MAX_CACHE_TTL = 3600;
const MIN_TIMEOUT_MS = 1e3;
/** Resolve the DSH home directory ($DSH_HOME or ~/.dsh). */
function dshHome() {
	const explicit = process.env.DSH_HOME;
	if (typeof explicit === "string" && explicit.length > 0) return explicit;
	return join(homedir(), ".dsh");
}
/** Resolved location of the plugin config file. */
function configFilePath() {
	return join(dshHome(), "ocgo-usage.json");
}
/**
* Load and merge config from file + env vars.
* Returns a fully resolved OcgoConfig; never throws.
*/
function loadConfig() {
	const fileConfig = readFileConfig();
	return {
		baseUrl: pickString(process.env["OPENCODE_GO_BASE_URL"], asString(fileConfig?.baseUrl)) || "https://opencode.ai",
		cacheTTL: clamp(pickNumber(process.env[ENV_CACHE_TTL], asNumber(fileConfig?.cacheTTL), 300), 60, MAX_CACHE_TTL),
		timeoutMs: Math.max(MIN_TIMEOUT_MS, pickNumber(process.env[ENV_TIMEOUT_MS], asNumber(fileConfig?.timeoutMs), DEFAULT_TIMEOUT_MS))
	};
}
function readFileConfig() {
	const path = configFilePath();
	if (!existsSync(path)) return null;
	try {
		const raw = readFileSync(path, "utf8");
		const parsed = JSON.parse(raw);
		if (parsed && typeof parsed === "object") return parsed;
		return null;
	} catch {
		return null;
	}
}
function pickString(envVal, fileVal) {
	if (envVal && envVal.length > 0) return envVal;
	if (fileVal && fileVal.length > 0) return fileVal;
}
function pickNumber(envVal, fileVal, fallback) {
	const fromEnv = envVal ? Number.parseInt(envVal, 10) : NaN;
	if (Number.isFinite(fromEnv)) return fromEnv;
	if (fileVal !== void 0 && Number.isFinite(fileVal)) return fileVal;
	return fallback;
}
function asString(v) {
	return typeof v === "string" && v.length > 0 ? v : void 0;
}
function asNumber(v) {
	if (typeof v === "number" && Number.isFinite(v)) return v;
	if (typeof v === "string") {
		const n = Number.parseInt(v, 10);
		if (Number.isFinite(n)) return n;
	}
}
function clamp(n, min, max) {
	return Math.max(min, Math.min(max, n));
}
//#endregion
//#region src/service.ts
/**
* @koco-co/dsh-ocgo-usage host service — the cached OpenCode Go usage read.
*
* Resolves the API key on every query from the DSH credential,
* fetches `/zen/go/v1/usage`, and caches the result so the browser readout can
* poll without spamming opencode.ai.
* @module @koco-co/dsh-ocgo-usage/service
*/
/** After a failed fetch, skip further provider queries for this long. */
const FAILURE_COOLDOWN_MS = 6e4;
/** Map a UsageError (or any error) to a browser-safe view. */
function errorView(error) {
	if (error instanceof UsageError) return {
		error: error.code,
		message: error.message
	};
	return {
		error: "fetch",
		message: error instanceof Error ? error.message : String(error)
	};
}
/**
* Cached OpenCode Go usage read. `view()` answers from a fresh cache,
* otherwise queries the provider (deduped when concurrent). A failed query
* enters a short cooldown so a broken key is not hammered by the poller.
*/
var OcgoUsageService = class extends Service {
	enabled;
	resolveAutoKey;
	cached;
	cachedAt = 0;
	failureUntilMs = 0;
	lastError;
	inflight;
	constructor(ctx, config = {}, options = {}) {
		super(ctx, "ocgoUsage");
		this.enabled = config.enabled ?? true;
		this.resolveAutoKey = options.resolveAutoKey ?? (async () => void 0);
	}
	/** Whether the service answers queries while enabled. */
	isEnabled() {
		return this.enabled;
	}
	/** Cache TTL from the live config (seconds → ms). */
	ttlMs() {
		return loadConfig().cacheTTL * 1e3;
	}
	/** Resolve the key DSH stores for opencode-go (or the ambient fallback). */
	async resolveKey() {
		try {
			return (await this.resolveAutoKey())?.trim() || void 0;
		} catch {
			return;
		}
	}
	/** RPC: most recent usage view. Returns the cached view when it is still
	* fresh, otherwise re-queries the provider (deduped when concurrent). */
	async view() {
		if (!this.enabled) return {
			error: "disabled",
			message: "The ocgo-usage plugin is disabled."
		};
		const now = Date.now();
		if (this.cached !== void 0 && now - this.cachedAt < this.ttlMs()) return toView(this.cached);
		if (now < this.failureUntilMs) return this.lastError ?? {
			error: "fetch",
			message: "Unknown failure"
		};
		if (this.inflight !== void 0) return this.inflight;
		this.inflight = this.query().then((view) => {
			if (view.error === void 0) this.lastError = void 0;
			else {
				this.lastError = view;
				this.failureUntilMs = Date.now() + FAILURE_COOLDOWN_MS;
			}
			return view;
		}).finally(() => {
			this.inflight = void 0;
		});
		return this.inflight;
	}
	/** RPC: force a fresh provider query (bypasses the cache window). */
	async refresh() {
		if (!this.enabled) return {
			error: "disabled",
			message: "The ocgo-usage plugin is disabled."
		};
		const view = await this.query();
		if (view.error === void 0) {
			this.lastError = void 0;
			this.failureUntilMs = 0;
		} else {
			this.lastError = view;
			this.failureUntilMs = Date.now() + FAILURE_COOLDOWN_MS;
		}
		return view;
	}
	async query() {
		try {
			const data = await fetchUsage(await this.resolveKey() ?? "", loadConfig());
			this.cached = data;
			this.cachedAt = Date.now();
			return toView(data);
		} catch (error) {
			return errorView(error);
		}
	}
};
/** Convert the internal normalized shape into the browser view. */
function toView(data) {
	return {
		updatedAt: data.updatedAt,
		...data.rolling === void 0 ? {} : { rolling: data.rolling },
		...data.weekly === void 0 ? {} : { weekly: data.weekly },
		...data.monthly === void 0 ? {} : { monthly: data.monthly }
	};
}
//#endregion
//#region src/index.ts
/** Stable cordis plugin name (matches cordis.patch.yml insert id). */
const name = "ocgo-usage";
/** Services required before the usage service can answer. */
const inject = ["webServer", "credentials"];
/** Register the usage service and its API routes on the context. */
function apply(ctx, config = {}) {
	const routes = makeOcgoRoutes(new OcgoUsageService(ctx, config, { resolveAutoKey: () => resolveStoredApiKey(ctx) }));
	ctx.effect(() => {
		const disposers = routes.map((route) => ctx.webServer.register(route));
		return () => {
			for (const dispose of disposers) dispose();
		};
	}, "ocgo-usage: routes");
}
//#endregion
export { OCGO_API_PREFIX, OPENCODE_GO_API_KEY_REF, OcgoUsageService, USAGE_PATH, UsageError, apply, configFilePath, fetchUsage, fetchViaApiKey, fromUsagePayload, inject, loadConfig, makeOcgoRoutes, name, resolveStoredApiKey };
