import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { Service } from "@deepseek-ai/cordis";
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
	constructor(message, code) {
		super(message);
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
		} catch {
			throw new UsageError("Usage endpoint returned invalid JSON", "invalid");
		}
	} catch (e) {
		if (e instanceof UsageError) throw e;
		if (e instanceof Error && e.name === "AbortError") throw new UsageError(`Request timed out after ${timeoutMs}ms`, "timeout");
		throw new UsageError(String(e instanceof Error ? e.message : e), "fetch");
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
	if (!apiKey) throw new UsageError("No API key: configure opencode-go in DSH settings or set a manual key", "noconfig");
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
	const apiKey = asString(fileConfig?.apiKey)?.trim();
	const baseUrl = pickString(process.env["OPENCODE_GO_BASE_URL"], asString(fileConfig?.baseUrl)) || "https://opencode.ai";
	const cacheTTL = clamp(pickNumber(process.env[ENV_CACHE_TTL], asNumber(fileConfig?.cacheTTL), 300), 60, MAX_CACHE_TTL);
	const timeoutMs = Math.max(0, pickNumber(process.env[ENV_TIMEOUT_MS], asNumber(fileConfig?.timeoutMs), DEFAULT_TIMEOUT_MS));
	return {
		...apiKey !== void 0 ? { apiKey } : {},
		baseUrl,
		cacheTTL,
		timeoutMs
	};
}
/** Mask the last 4 characters of a secret for the browser (full value when ≤ 4 chars). */
function maskSecret(value) {
	if (value === void 0 || value.length === 0) return {
		set: false,
		tail: ""
	};
	return {
		set: true,
		tail: value.length <= 4 ? value : value.slice(-4)
	};
}
/**
* Write the manual API key into the config file (preserving baseUrl/ttl
* fields), chmod 600, and return the masked manual field. Pass `null` or an
* empty string to clear the override. Legacy cookie/workspaceID keys are
* dropped. Never throws: a failed write returns the current masked state.
*/
function writeConfigFile(partial) {
	const next = { ...readFileConfig() ?? {} };
	delete next.cookie;
	delete next.workspaceID;
	if (partial.apiKey !== void 0) {
		const value = typeof partial.apiKey === "string" ? partial.apiKey.trim() : "";
		if (value.length > 0) next.apiKey = value;
		else delete next.apiKey;
	}
	const path = configFilePath();
	try {
		writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`, { mode: 384 });
		chmodSync(path, 384);
	} catch {
		return maskSecret(loadConfig().apiKey);
	}
	return maskSecret(asString(next.apiKey)?.trim());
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
/** Read a bounded JSON request body. */
function readJsonBody(req) {
	return new Promise((resolve, reject) => {
		const chunks = [];
		let size = 0;
		req.on("data", (chunk) => {
			size += chunk.length;
			if (size > 65536) {
				reject(/* @__PURE__ */ new Error("body-too-large"));
				req.destroy();
				return;
			}
			chunks.push(chunk);
		});
		req.on("end", () => {
			const raw = Buffer.concat(chunks).toString("utf8");
			if (raw.length === 0) {
				resolve({});
				return;
			}
			try {
				resolve(JSON.parse(raw));
			} catch {
				reject(/* @__PURE__ */ new Error("bad-json"));
			}
		});
		req.on("error", reject);
	});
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
/** Describe a failed config write for the browser without leaking the key. */
function writeError(error) {
	if (error instanceof UsageError) return {
		status: 400,
		body: {
			ok: false,
			error: error.code,
			message: error.message
		}
	};
	return {
		status: 400,
		body: {
			ok: false,
			error: "invalid",
			message: error instanceof Error ? error.message : String(error)
		}
	};
}
/**
* The config editor routes: GET the masked key view, POST a manual key
* override to validate and write. Clearing a key is `{ apiKey: null }` or an
* empty string. A successful write invalidates the usage cache so the next
* poll re-queries with the fresh key immediately (bypassing any cooldown).
*/
function makeConfigRoutes(service) {
	const read = () => service.maskedConfig();
	const write = async (req) => {
		const body = await readJsonBody(req);
		if ("apiKey" in body) {
			const raw = body.apiKey;
			if (raw === null || raw === void 0 || raw === "") writeConfigFile({ apiKey: null });
			else if (typeof raw !== "string") throw new UsageError("apiKey must be a string or null", "invalid");
			else {
				const key = raw.trim();
				if (key.length === 0) writeConfigFile({ apiKey: null });
				else {
					await service.validateApiKey(key);
					writeConfigFile({ apiKey: key });
				}
			}
			service.invalidateCache();
		}
		return service.maskedConfig();
	};
	return [{
		kind: "exact",
		path: `${OCGO_API_PREFIX}/config`,
		handler: (req, res) => {
			if (req.method === "GET") {
				Promise.resolve(read()).then((value) => json(res, 200, value), (error) => {
					json(res, 500, {
						ok: false,
						error: error instanceof Error ? error.message : String(error)
					});
				});
				return;
			}
			if (req.method === "POST") {
				if (!(req.headers["content-type"] ?? "").toLowerCase().startsWith("application/json")) {
					json(res, 415, {
						ok: false,
						error: "unsupported-media-type"
					});
					return;
				}
				Promise.resolve(write(req)).then((value) => json(res, 200, value), (error) => {
					const { status, body } = writeError(error);
					json(res, status, body);
				});
				return;
			}
			json(res, 405, {
				ok: false,
				error: "method-not-allowed"
			});
		}
	}];
}
/** Build the full usage API route family for one service. */
function makeOcgoRoutes(service) {
	return [
		getRoute(OCGO_API_PREFIX, () => service.view()),
		getRoute(`${OCGO_API_PREFIX}/refresh`, () => service.refresh()),
		...makeConfigRoutes(service)
	];
}
//#endregion
//#region src/service.ts
/**
* @koco-co/dsh-ocgo-usage host service — the cached OpenCode Go usage read.
*
* Resolves the API key on every query (manual override > DSH credential),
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
	/** Resolve both key sources; manual wins when both exist. */
	async keyState() {
		const manual = loadConfig().apiKey;
		let auto;
		try {
			auto = await this.resolveAutoKey();
		} catch {
			auto = void 0;
		}
		const source = manual !== void 0 ? "manual" : auto !== void 0 ? "auto" : "none";
		return {
			...manual !== void 0 ? { manual } : {},
			...auto !== void 0 ? { auto } : {},
			source
		};
	}
	/** Masked key view for the browser config editor. */
	async maskedConfig() {
		const state = await this.keyState();
		return {
			manual: maskSecret(state.manual),
			auto: maskSecret(state.auto),
			source: state.source
		};
	}
	/**
	* Validate a candidate manual key by performing one usage read. Throws
	* UsageError (code `unauthorized` for a rejected key) on failure.
	*/
	async validateApiKey(apiKey) {
		const key = apiKey.trim();
		if (key.length === 0) throw new UsageError("API key must not be empty", "noconfig");
		await fetchViaApiKey(key, loadConfig());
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
	/**
	* Drop the cached usage, the failure cooldown, and the last error so the
	* next read re-queries with the freshly written key. Called after a config
	* edit.
	*/
	invalidateCache() {
		this.cached = void 0;
		this.cachedAt = 0;
		this.failureUntilMs = 0;
		this.lastError = void 0;
	}
	async query() {
		try {
			const state = await this.keyState();
			const data = await fetchUsage(state.manual ?? state.auto ?? "", loadConfig());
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
export { OCGO_API_PREFIX, OPENCODE_GO_API_KEY_REF, OcgoUsageService, USAGE_PATH, UsageError, apply, configFilePath, fetchUsage, fetchViaApiKey, fromUsagePayload, inject, loadConfig, makeOcgoRoutes, maskSecret, name, resolveStoredApiKey };
