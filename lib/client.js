window.__ModuleLoader__.load({
	id: "@koco-co/dsh-ocgo-usage",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom = require("react-dom");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/provider.ts
		/**
		* Provider matching for @koco-co/dsh-ocgo-usage: decide when the chip should show.
		* Pure and shared so the client logic is unit-testable without a browser.
		* @module @koco-co/dsh-ocgo-usage/provider
		*/
		/** The provider whose model selection shows the chip. */
		const OCGO_PROVIDER = "opencode-go";
		/** True when a provider/model means "show OpenCode Go usage". */
		function isOpenCodeGo(provider) {
			return provider === "opencode-go" || provider?.startsWith(`opencode-go/`) === true;
		}
		//#endregion
		//#region \0dsh-css:/Users/poco/Projects/dsh-plugins/dsh-opencode-go-usage/src/client/ocgo.module.css.mjs
		const css = ".I1hnMq_wrap{display:inline-flex;position:relative}.I1hnMq_chip{box-sizing:border-box;border-radius:var(--dsw-radius-sm,8px);height:28px;color:var(--dsw-alias-label-secondary,#5c5f66);font:inherit;cursor:pointer;white-space:nowrap;user-select:none;background:0 0;border:0;align-items:center;gap:4px;padding:0 4px 0 8px;font-size:13px;font-weight:400;line-height:20px;transition:background-color .12s;display:inline-flex}@media (hover:hover){.I1hnMq_chip:hover:not(:disabled),.I1hnMq_chipOpen{background:var(--dsw-alias-interactive-bg-hover,#2631480f)}}.I1hnMq_chip:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:-2px}.I1hnMq_chip:disabled,.I1hnMq_staticChip{cursor:default}.I1hnMq_ellipsis{color:var(--dsw-alias-label-tertiary,#8a8d93);letter-spacing:.06em}.I1hnMq_logo{flex:none;display:inline-flex}.I1hnMq_logoPrimary{fill:var(--dsw-alias-label-primary,#0f1115)}.I1hnMq_logoMuted{fill:var(--dsw-alias-label-caption,#8a8d93)}.I1hnMq_seg{font-variant-numeric:tabular-nums;align-items:baseline;gap:3px;display:inline-flex}.I1hnMq_segSep{opacity:.45}.I1hnMq_chevron{color:var(--dsw-alias-label-tertiary,#8a8d93);flex:none;transition:transform .12s;display:inline-flex}.I1hnMq_chevronOpen{transform:rotate(180deg)}.I1hnMq_segOk{color:var(--dsw-alias-state-success-primary,#46784e)}.I1hnMq_segWarn{color:var(--dsw-alias-state-warn-primary,#a3681f)}.I1hnMq_segCrit{color:var(--dsw-alias-state-error-primary,#a63f3f);font-weight:600}.I1hnMq_chipRefreshFailed{color:var(--dsw-alias-state-error-primary,#a63f3f);margin-left:2px;font-size:12px;line-height:18px}.I1hnMq_menu{box-sizing:border-box;z-index:1100;border-radius:var(--dsw-radius-md,12px);width:280px;max-width:calc(100vw - 24px);color:var(--dsw-alias-label-primary,#0f1115);visibility:hidden;isolation:isolate;--dsw-elevation-stroke-color:var(--dsw-alias-border-l1,#00000014);box-shadow:var(--dsw-elevation-prominent,0 8px 24px #00000029);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2,#00000029);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2,#00000047);border:0;flex-direction:column;padding:4px;font-size:13px;line-height:20px;display:flex;position:fixed;overflow:hidden}.I1hnMq_menu:focus{outline:none}.I1hnMq_menu>*{animation:.1s ease-out I1hnMq_ocgo-menu-in}.I1hnMq_material{z-index:-1;border-radius:inherit;background:var(--dsw-menu-surface-fill,var(--dsw-alias-bg-layer-2,#fff));backdrop-filter:var(--dsw-menu-backdrop-filter,blur(20px));pointer-events:none;position:absolute;inset:0}.I1hnMq_content{overscroll-behavior:contain;flex-direction:column;min-height:0;display:flex;overflow-y:auto}.I1hnMq_rows,.I1hnMq_metric{flex-direction:column;display:flex}.I1hnMq_row{box-sizing:border-box;justify-content:space-between;align-items:center;gap:12px;min-height:26px;padding:4px 8px 2px;display:flex}.I1hnMq_track{background:var(--dsw-alias-border-l1,#00000014);border-radius:999px;height:3px;margin:0 8px 8px;overflow:hidden}.I1hnMq_fill{border-radius:inherit;background:currentColor;height:100%;transition:width .2s}.I1hnMq_rowLabel{color:var(--dsw-alias-label-secondary,#5c5f66);white-space:nowrap;font-size:13px;line-height:20px}.I1hnMq_rowValue{white-space:nowrap;font-variant-numeric:tabular-nums;align-items:baseline;gap:8px;display:inline-flex}.I1hnMq_percent{font-size:13px;font-weight:500;line-height:20px}.I1hnMq_reset{color:var(--dsw-alias-label-tertiary,#8a8d93);font-size:12px;line-height:18px}.I1hnMq_foot{border-top:.5px solid var(--dsw-alias-border-l2,#00000014);justify-content:space-between;align-items:center;gap:8px;min-height:28px;padding:4px 2px 0 8px;display:flex}.I1hnMq_feedback{min-width:0;color:var(--dsw-alias-state-error-primary,#a63f3f);white-space:nowrap;font-size:12px;line-height:18px}.I1hnMq_footRight{align-items:center;gap:4px;margin-left:auto;display:inline-flex}.I1hnMq_iconButton{box-sizing:border-box;border-radius:var(--dsw-radius-sm,8px);width:24px;height:24px;color:var(--dsw-alias-label-secondary,#5c5f66);cursor:pointer;background:0 0;border:0;justify-content:center;align-items:center;padding:0;display:inline-flex}@media (hover:hover){.I1hnMq_iconButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,#2631480f);color:var(--dsw-alias-label-primary,#0f1115)}}.I1hnMq_iconButton:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe));outline-offset:1px}.I1hnMq_iconButton:disabled{opacity:.45;cursor:default}.I1hnMq_iconSpinning{animation:.8s linear infinite I1hnMq_ocgo-spin}.I1hnMq_updated{color:var(--dsw-alias-label-tertiary,#8a8d93);white-space:nowrap;font-variant-numeric:tabular-nums;font-size:12px;line-height:18px}.I1hnMq_backing{z-index:-1;border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-bg-base,#fff);pointer-events:none;visibility:hidden;display:none;position:fixed}html[data-platform=darwin] .I1hnMq_backing{display:block}.I1hnMq_backing[data-visible=true]{animation:.1s ease-out I1hnMq_ocgo-menu-in}@keyframes I1hnMq_ocgo-menu-in{0%{opacity:0}to{opacity:1}}@keyframes I1hnMq_ocgo-spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.I1hnMq_chip,.I1hnMq_chevron,.I1hnMq_fill{transition:none}.I1hnMq_menu>*,.I1hnMq_backing,.I1hnMq_iconSpinning{animation:none}}";
		const tagId = "@koco-co/dsh-ocgo-usage/ocgo.module.css";
		if (typeof document !== "undefined") {
			const existing = document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]");
			const tag = existing ?? document.createElement("style");
			if (existing === null) {
				tag.dataset.plugin = "@koco-co/dsh-ocgo-usage";
				tag.dataset.pluginCss = tagId;
				document.head.appendChild(tag);
			}
			if (tag.textContent !== css) tag.textContent = css;
		}
		var ocgo_module_css_default = {
			"backing": "I1hnMq_backing",
			"chevron": "I1hnMq_chevron",
			"chevronOpen": "I1hnMq_chevronOpen",
			"chip": "I1hnMq_chip",
			"chipOpen": "I1hnMq_chipOpen",
			"chipRefreshFailed": "I1hnMq_chipRefreshFailed",
			"content": "I1hnMq_content",
			"ellipsis": "I1hnMq_ellipsis",
			"feedback": "I1hnMq_feedback",
			"fill": "I1hnMq_fill",
			"foot": "I1hnMq_foot",
			"footRight": "I1hnMq_footRight",
			"iconButton": "I1hnMq_iconButton",
			"iconSpinning": "I1hnMq_iconSpinning",
			"logo": "I1hnMq_logo",
			"logoMuted": "I1hnMq_logoMuted",
			"logoPrimary": "I1hnMq_logoPrimary",
			"material": "I1hnMq_material",
			"menu": "I1hnMq_menu",
			"metric": "I1hnMq_metric",
			"ocgo-menu-in": "I1hnMq_ocgo-menu-in",
			"ocgo-spin": "I1hnMq_ocgo-spin",
			"percent": "I1hnMq_percent",
			"reset": "I1hnMq_reset",
			"row": "I1hnMq_row",
			"rowLabel": "I1hnMq_rowLabel",
			"rowValue": "I1hnMq_rowValue",
			"rows": "I1hnMq_rows",
			"seg": "I1hnMq_seg",
			"segCrit": "I1hnMq_segCrit",
			"segOk": "I1hnMq_segOk",
			"segSep": "I1hnMq_segSep",
			"segWarn": "I1hnMq_segWarn",
			"staticChip": "I1hnMq_staticChip",
			"track": "I1hnMq_track",
			"updated": "I1hnMq_updated",
			"wrap": "I1hnMq_wrap"
		};
		//#endregion
		//#region src/client/OcgoDockEntry.tsx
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
		/** Poll interval for the host usage snapshot. */
		const POLL_MS = 1e4;
		/** How long a failed refresh message stays visible while old data is kept. */
		const REFRESH_FAILED_MS = 3e3;
		/** Geometry of the detached usage panel, matching the native model menu. */
		const PANEL_WIDTH = 280;
		const PANEL_MAX_HEIGHT = 360;
		const PANEL_GAP = 8;
		const VIEWPORT_MARGIN = 12;
		/** Short window labels shown inline in the chip. */
		const WINDOW_LABELS = {
			rolling: "5h",
			weekly: "wk",
			monthly: "mo"
		};
		/** Full window labels shown in the usage panel. */
		const WINDOW_TITLE_KEYS = {
			rolling: "ocgo.rolling",
			weekly: "ocgo.weekly",
			monthly: "ocgo.monthly"
		};
		/**
		* Per-window warn/critical thresholds. The rolling 5h window recovers fastest,
		* so it turns orange/red earliest; the monthly window recovers slowest and
		* warns later. Below `warn` = green, `warn`–`critical` = orange, at/above
		* `critical` (or rate-limited) = red.
		*/
		const WINDOW_THRESHOLDS = {
			rolling: {
				warn: 50,
				critical: 80
			},
			weekly: {
				warn: 65,
				critical: 85
			},
			monthly: {
				warn: 80,
				critical: 90
			}
		};
		/** Same-origin JSON fetch helper; surfaces the host's JSON error message. */
		async function ocgoFetch(path, init) {
			const response = await fetch(path, init);
			if (!response.ok) {
				let message = `ocgo-usage ${path} failed: ${response.status}`;
				try {
					const body = await response.json();
					if (typeof body.message === "string" && body.message.length > 0) message = body.message;
					else if (typeof body.error === "string") message = body.error;
				} catch {}
				throw new Error(message);
			}
			return await response.json();
		}
		/** The host usage API as the browser sees it (same-origin JSON endpoints). */
		const ocgoApi = {
			view: () => ocgoFetch("/api/ocgo-usage"),
			refresh: () => ocgoFetch("/api/ocgo-usage/refresh")
		};
		/** Failure codes that mean the opencode-go key must be configured or fixed. */
		function isAuthFailure(code) {
			return code === "noconfig" || code === "unauthorized" || code === "http401" || code === "http403";
		}
		/**
		* Format a duration (seconds) compactly: 45s / 23m / 5h 23m / 4d 6h.
		*/
		function formatDuration(totalSec) {
			if (totalSec < 60) return `${Math.max(0, Math.floor(totalSec))}s`;
			if (totalSec < 3600) return `${Math.floor(totalSec / 60)}m`;
			if (totalSec < 86400) {
				const h = Math.floor(totalSec / 3600);
				const m = Math.floor(totalSec % 3600 / 60);
				return m > 0 ? `${h}h ${m}m` : `${h}h`;
			}
			const d = Math.floor(totalSec / 86400);
			const h = Math.floor(totalSec % 86400 / 3600);
			return h > 0 ? `${d}d ${h}h` : `${d}d`;
		}
		/** Format an epoch-ms time as HH:MM. */
		function formatClock(epochMs) {
			const d = new Date(epochMs);
			return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
		}
		/** The colour class of one window: green / orange / red. */
		function severityClass(window) {
			const { warn, critical } = WINDOW_THRESHOLDS[window.kind];
			if (window.status === "rate-limited" || window.percent >= critical) return ocgo_module_css_default.segCrit;
			if (window.percent >= warn) return ocgo_module_css_default.segWarn;
			return ocgo_module_css_default.segOk;
		}
		/** The official OpenCode Go logo mark, inlined and themed via DSH label tokens. */
		function OcgoLogo() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				className: ocgo_module_css_default.logo,
				width: "22",
				height: "12",
				viewBox: "0 0 54 30",
				fill: "none",
				xmlns: "http://www.w3.org/2000/svg",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						className: ocgo_module_css_default.logoPrimary,
						d: "M24 30H0V0H24V6H6V24H18V18H12V12H24V30Z"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						className: ocgo_module_css_default.logoMuted,
						d: "M12 18H18V24H6V12H12V18Z"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						className: ocgo_module_css_default.logoMuted,
						d: "M48 12V24H36V12H48Z"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						className: ocgo_module_css_default.logoPrimary,
						d: "M54 30H30V0H54V30ZM36 24H48V6H36V24Z"
					})
				]
			});
		}
		/** Render one window segment: compact `· 5h 23%`. */
		function WindowSegment(props) {
			const { window, sep } = props;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: ocgo_module_css_default.seg,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ocgo_module_css_default.segSep,
					children: sep
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: severityClass(window),
					children: [
						WINDOW_LABELS[window.kind],
						" ",
						window.percent,
						"%"
					]
				})]
			});
		}
		/** The native refresh artwork (16px outline icon). */
		function RefreshIcon(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				className: props.spinning ? ocgo_module_css_default.iconSpinning : void 0,
				width: "16",
				height: "16",
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true",
				focusable: "false",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M14.5001 8C14.5 9.28552 14.1188 10.5422 13.4045 11.611C12.6903 12.6799 11.6752 13.5129 10.4875 14.0049C9.29982 14.4968 7.99295 14.6255 6.73212 14.3747C5.4713 14.124 4.31314 13.505 3.4041 12.596C2.49514 11.687 1.87614 10.5288 1.62537 9.26798C1.37459 8.00716 1.50331 6.70028 1.99525 5.51261C2.48719 4.32494 3.32025 3.30981 4.3891 2.59557C5.45795 1.88134 6.71458 1.50008 8.0001 1.5C9.9001 1.5 11.7001 2.3 13.0001 3.6L14.5001 5.1",
					stroke: "currentColor",
					strokeWidth: "1.2",
					strokeLinecap: "round",
					strokeLinejoin: "round"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M14.4999 1.5V5.1H10.8999",
					stroke: "currentColor",
					strokeWidth: "1.2",
					strokeLinecap: "round",
					strokeLinejoin: "round"
				})]
			});
		}
		/**
		* The OpenCode Go usage chip: polls the host snapshot, renders the three
		* windows inline, and opens a detached detail panel on click.
		* @param props - the composed dock entry props.
		*/
		function OcgoDockEntry(props) {
			const { t, provider: injectedProvider, subscribeProvider: injectedSubscribeProvider, openModelsSettings } = props;
			const [data, setData] = (0, react.useState)(null);
			const [failure, setFailure] = (0, react.useState)(null);
			const [loading, setLoading] = (0, react.useState)(true);
			const [refreshing, setRefreshing] = (0, react.useState)(false);
			const [showRefreshFailed, setShowRefreshFailed] = (0, react.useState)(false);
			const [open, setOpen] = (0, react.useState)(false);
			const panelId = (0, react.useId)();
			const wrapRef = (0, react.useRef)(null);
			const triggerRef = (0, react.useRef)(null);
			const menuRef = (0, react.useRef)(null);
			const backingRef = (0, react.useRef)(null);
			const dataRef = (0, react.useRef)(null);
			const requestSeqRef = (0, react.useRef)(0);
			const activeRequestsRef = (0, react.useRef)(0);
			const refreshingRef = (0, react.useRef)(false);
			const refreshFailedTimerRef = (0, react.useRef)(null);
			const readProvider = (0, react.useCallback)(() => {
				try {
					return injectedProvider?.();
				} catch {
					return;
				}
			}, [injectedProvider]);
			const subscribeProvider = (0, react.useCallback)((onStoreChange) => {
				if (injectedSubscribeProvider === void 0) return () => {};
				try {
					return injectedSubscribeProvider(() => {
						if (!isOpenCodeGo(readProvider())) setOpen(false);
						onStoreChange();
					});
				} catch {
					return () => {};
				}
			}, [injectedSubscribeProvider, readProvider]);
			const visible = isOpenCodeGo((0, react.useSyncExternalStore)(subscribeProvider, readProvider, () => void 0));
			const windows = data === null ? [] : [
				data.rolling,
				data.weekly,
				data.monthly
			].filter((window) => window !== void 0);
			const authFailure = failure !== null && isAuthFailure(failure.code);
			const clearRefreshFailed = (0, react.useCallback)(() => {
				if (refreshFailedTimerRef.current !== null) {
					window.clearTimeout(refreshFailedTimerRef.current);
					refreshFailedTimerRef.current = null;
				}
				setShowRefreshFailed(false);
			}, []);
			const flashRefreshFailed = (0, react.useCallback)(() => {
				if (refreshFailedTimerRef.current !== null) window.clearTimeout(refreshFailedTimerRef.current);
				setShowRefreshFailed(true);
				refreshFailedTimerRef.current = window.setTimeout(() => {
					refreshFailedTimerRef.current = null;
					setShowRefreshFailed(false);
				}, REFRESH_FAILED_MS);
			}, []);
			/**
			* Read one usage snapshot. A manual refresh bypasses the host cache; polling
			* is skipped while any manual request is in flight so it cannot supersede
			* the refresh or clear its spinner.
			*/
			const load = (0, react.useCallback)(async (refresh) => {
				if (refresh) {
					if (refreshingRef.current) return;
					refreshingRef.current = true;
					setRefreshing(true);
				} else if (refreshingRef.current || activeRequestsRef.current > 0) return;
				const seq = ++requestSeqRef.current;
				activeRequestsRef.current += 1;
				try {
					const next = await (refresh ? ocgoApi.refresh() : ocgoApi.view());
					if (seq !== requestSeqRef.current) return;
					if (typeof next.error === "string" && next.error.length > 0) {
						const nextFailure = {
							code: next.error,
							...next.message !== void 0 ? { message: next.message } : {}
						};
						setFailure(nextFailure);
						if (isAuthFailure(next.error)) setOpen(false);
						if (isAuthFailure(next.error) || dataRef.current === null) clearRefreshFailed();
						else flashRefreshFailed();
						return;
					}
					dataRef.current = next;
					setData(next);
					setFailure(null);
					if (next.rolling === void 0 && next.weekly === void 0 && next.monthly === void 0) setOpen(false);
					clearRefreshFailed();
				} catch (error) {
					if (seq !== requestSeqRef.current) return;
					setFailure({
						code: "fetch",
						message: error instanceof Error ? error.message : String(error)
					});
					if (dataRef.current !== null) flashRefreshFailed();
					else clearRefreshFailed();
				} finally {
					activeRequestsRef.current = Math.max(0, activeRequestsRef.current - 1);
					if (seq === requestSeqRef.current) {
						setLoading(false);
						if (refresh) {
							refreshingRef.current = false;
							setRefreshing(false);
						}
					}
				}
			}, [clearRefreshFailed, flashRefreshFailed]);
			(0, react.useEffect)(() => {
				if (!visible) return;
				load(false);
				const timer = window.setInterval(() => {
					load(false);
				}, POLL_MS);
				const onVisibility = () => {
					if (document.visibilityState === "visible") load(false);
				};
				document.addEventListener("visibilitychange", onVisibility);
				return () => {
					window.clearInterval(timer);
					document.removeEventListener("visibilitychange", onVisibility);
				};
			}, [load, visible]);
			(0, react.useEffect)(() => {
				return () => {
					requestSeqRef.current += 1;
					if (refreshFailedTimerRef.current !== null) {
						window.clearTimeout(refreshFailedTimerRef.current);
						refreshFailedTimerRef.current = null;
					}
				};
			}, []);
			(0, react.useEffect)(() => {
				if (!open || !visible || authFailure || windows.length === 0) return;
				menuRef.current?.focus({ preventScroll: true });
			}, [
				open,
				visible,
				authFailure,
				windows.length
			]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const onPointerDown = (event) => {
					const target = event.target;
					if (target !== null && (wrapRef.current?.contains(target) || menuRef.current?.contains(target))) return;
					setOpen(false);
				};
				const onKeyDown = (event) => {
					if (event.key !== "Escape") return;
					event.preventDefault();
					setOpen(false);
					triggerRef.current?.focus({ preventScroll: true });
				};
				document.addEventListener("pointerdown", onPointerDown, true);
				document.addEventListener("keydown", onKeyDown, true);
				return () => {
					document.removeEventListener("pointerdown", onPointerDown, true);
					document.removeEventListener("keydown", onKeyDown, true);
				};
			}, [open]);
			(0, react.useLayoutEffect)(() => {
				if (!open || !visible || authFailure || windows.length === 0) return;
				const menu = menuRef.current;
				const trigger = triggerRef.current;
				if (menu === null || trigger === null) return;
				const place = () => {
					const backing = backingRef.current;
					const rect = trigger.getBoundingClientRect();
					const vw = window.innerWidth;
					const vh = window.innerHeight;
					menu.style.maxHeight = "none";
					const naturalHeight = menu.offsetHeight;
					const aboveMax = Math.min(PANEL_MAX_HEIGHT, Math.max(0, rect.top - PANEL_GAP - VIEWPORT_MARGIN));
					const belowMax = Math.min(PANEL_MAX_HEIGHT, Math.max(0, vh - rect.bottom - PANEL_GAP - VIEWPORT_MARGIN));
					const side = naturalHeight <= aboveMax || !(naturalHeight <= belowMax) && aboveMax >= belowMax ? "top" : "bottom";
					const maxHeight = Math.max(0, side === "top" ? aboveMax : belowMax);
					const height = Math.min(naturalHeight, maxHeight, Math.max(0, vh - 24));
					const width = Math.min(PANEL_WIDTH, Math.max(0, vw - 24));
					const left = Math.min(Math.max(rect.right - width, VIEWPORT_MARGIN), Math.max(VIEWPORT_MARGIN, vw - VIEWPORT_MARGIN - width));
					const rawTop = side === "top" ? rect.top - PANEL_GAP - height : rect.bottom + PANEL_GAP;
					const top = Math.min(Math.max(rawTop, VIEWPORT_MARGIN), Math.max(VIEWPORT_MARGIN, vh - VIEWPORT_MARGIN - height));
					menu.style.left = `${Math.round(left)}px`;
					menu.style.top = `${Math.round(top)}px`;
					menu.style.width = `${Math.round(width)}px`;
					menu.style.maxHeight = `${Math.round(maxHeight)}px`;
					menu.style.visibility = "visible";
					menu.dataset.side = side;
					if (backing !== null) {
						backing.style.left = `${Math.round(left)}px`;
						backing.style.top = `${Math.round(top)}px`;
						backing.style.width = `${Math.round(width)}px`;
						backing.style.height = `${Math.max(0, menu.getBoundingClientRect().height)}px`;
						backing.style.visibility = "visible";
						backing.dataset.visible = "true";
					}
				};
				place();
				const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
				observer?.observe(menu);
				observer?.observe(trigger);
				window.addEventListener("resize", place);
				document.addEventListener("scroll", place, true);
				const viewport = window.visualViewport;
				viewport?.addEventListener("resize", place);
				viewport?.addEventListener("scroll", place);
				return () => {
					observer?.disconnect();
					window.removeEventListener("resize", place);
					document.removeEventListener("scroll", place, true);
					viewport?.removeEventListener("resize", place);
					viewport?.removeEventListener("scroll", place);
				};
			}, [
				open,
				visible,
				authFailure,
				windows.length
			]);
			if (!visible) return null;
			if (loading && data === null && failure === null) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: `${ocgo_module_css_default.wrap} ${ocgo_module_css_default.chip} ${ocgo_module_css_default.staticChip}`,
				role: "status",
				"aria-label": t("ocgo.loading"),
				title: t("ocgo.loading"),
				"data-testid": "ocgo-chip-loading",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(OcgoLogo, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ocgo_module_css_default.ellipsis,
					"aria-hidden": "true",
					children: "…"
				})]
			});
			if (authFailure) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: ocgo_module_css_default.wrap,
				"data-testid": "ocgo-chip-auth",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: ocgo_module_css_default.chip,
					onClick: () => openModelsSettings?.(),
					title: t(failure.code === "noconfig" ? "ocgo.authTooltip" : "ocgo.unauthorizedTooltip"),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(OcgoLogo, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("ocgo.authMissing") })]
				})
			});
			if (data === null) {
				const detail = failure?.message !== void 0 && failure.message.length > 0 ? t("ocgo.errorWithMessage", { message: failure.message }) : t("ocgo.error");
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: ocgo_module_css_default.chip,
					onClick: () => {
						setLoading(true);
						load(true);
					},
					title: detail,
					"aria-label": detail,
					"data-testid": "ocgo-chip-error",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(OcgoLogo, {}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("ocgo.error") })]
				});
			}
			if (windows.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: ocgo_module_css_default.chip,
				onClick: () => {
					load(true);
				},
				disabled: refreshing,
				title: t("ocgo.refresh"),
				"data-testid": "ocgo-chip-empty",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(OcgoLogo, {}),
					" ",
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("ocgo.unavailable") })
				]
			});
			const sep = ` ${t("ocgo.sep")} `;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: ocgo_module_css_default.wrap,
				ref: wrapRef,
				"data-testid": "ocgo-chip",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					ref: triggerRef,
					type: "button",
					className: open ? `${ocgo_module_css_default.chip} ${ocgo_module_css_default.chipOpen}` : ocgo_module_css_default.chip,
					onClick: () => setOpen((current) => !current),
					"aria-expanded": open,
					"aria-controls": open ? panelId : void 0,
					"aria-haspopup": "dialog",
					title: open ? t("ocgo.collapse") : t("ocgo.expand"),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(OcgoLogo, {}),
						windows.map((window) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WindowSegment, {
							window,
							sep
						}, window.kind)),
						showRefreshFailed && !open && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ocgo_module_css_default.chipRefreshFailed,
							"data-testid": "ocgo-chip-refresh-failed",
							children: t("ocgo.refreshFailed")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: open ? `${ocgo_module_css_default.chevron} ${ocgo_module_css_default.chevronOpen}` : ocgo_module_css_default.chevron,
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
								width: "12",
								height: "12",
								viewBox: "0 0 12 12",
								fill: "none",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
									d: "M3 4.5L6 7.5L9 4.5",
									stroke: "currentColor",
									strokeWidth: "1.5",
									strokeLinecap: "round",
									strokeLinejoin: "round"
								})
							})
						})
					]
				}), open && !authFailure && windows.length > 0 && (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					ref: menuRef,
					id: panelId,
					role: "dialog",
					"aria-label": t("ocgo.menuLabel"),
					tabIndex: -1,
					className: ocgo_module_css_default.menu,
					"data-testid": "ocgo-panel",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						"aria-hidden": "true",
						className: ocgo_module_css_default.material
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: ocgo_module_css_default.content,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: ocgo_module_css_default.rows,
							children: windows.map((window) => {
								const percent = Math.max(0, Math.min(100, window.percent));
								const title = t(WINDOW_TITLE_KEYS[window.kind]);
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: ocgo_module_css_default.metric,
									"data-testid": `ocgo-row-${window.kind}`,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: ocgo_module_css_default.row,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: ocgo_module_css_default.rowLabel,
											children: title
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: ocgo_module_css_default.rowValue,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: `${ocgo_module_css_default.percent} ${severityClass(window)}`,
												children: [window.percent, "%"]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: ocgo_module_css_default.reset,
												children: t("ocgo.resetsIn", { duration: formatDuration(window.resetInSec) })
											})]
										})]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: ocgo_module_css_default.track,
										role: "progressbar",
										"aria-label": title,
										"aria-valuemin": 0,
										"aria-valuemax": 100,
										"aria-valuenow": percent,
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: `${ocgo_module_css_default.fill} ${severityClass(window)}`,
											style: { width: `${percent}%` }
										})
									})]
								}, window.kind);
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: ocgo_module_css_default.foot,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ocgo_module_css_default.feedback,
								"aria-live": "polite",
								children: showRefreshFailed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									"data-testid": "ocgo-refresh-failed",
									children: t("ocgo.refreshFailed")
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: ocgo_module_css_default.footRight,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: ocgo_module_css_default.iconButton,
									onClick: () => {
										load(true);
									},
									disabled: refreshing,
									"aria-label": t("ocgo.refresh"),
									"aria-busy": refreshing,
									title: t("ocgo.refresh"),
									"data-testid": "ocgo-refresh",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RefreshIcon, { spinning: refreshing })
								}), data.updatedAt !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: ocgo_module_css_default.updated,
									"data-testid": "ocgo-updated",
									children: t("ocgo.fetchedAt", { time: formatClock(data.updatedAt) })
								})]
							})]
						})]
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					ref: backingRef,
					"aria-hidden": "true",
					className: ocgo_module_css_default.backing
				})] }), document.body)]
			});
		}
		//#endregion
		//#region src/client/locales.ts
		/** Chinese copy. */
		const zh = {
			"ocgo.loading": "正在读取用量",
			"ocgo.unavailable": "用量不可用",
			"ocgo.authMissing": "API Key 未设置",
			"ocgo.authTooltip": "在 DSH 设置 → 模型中配置 opencode-go API Key",
			"ocgo.unauthorizedTooltip": "API Key 无效，请在 DSH 设置 → 模型中检查 opencode-go API Key",
			"ocgo.error": "查询失败",
			"ocgo.errorWithMessage": "查询失败：{message}",
			"ocgo.refresh": "刷新用量",
			"ocgo.refreshFailed": "刷新失败",
			"ocgo.fetchedAt": "更新于 {time}",
			"ocgo.rolling": "5h 滚动",
			"ocgo.weekly": "每周",
			"ocgo.monthly": "每月",
			"ocgo.resetsIn": "剩余 {duration}",
			"ocgo.expand": "展开用量详情",
			"ocgo.collapse": "收起用量详情",
			"ocgo.menuLabel": "OpenCode Go 用量详情",
			"ocgo.sep": "·"
		};
		/** English copy. */
		const en = {
			"ocgo.loading": "Loading usage",
			"ocgo.unavailable": "Usage unavailable",
			"ocgo.authMissing": "API key not set",
			"ocgo.authTooltip": "Set the opencode-go API key in DSH Settings → Models",
			"ocgo.unauthorizedTooltip": "The API key was rejected. Check the opencode-go key in DSH Settings → Models",
			"ocgo.error": "Query failed",
			"ocgo.errorWithMessage": "Query failed: {message}",
			"ocgo.refresh": "Refresh usage",
			"ocgo.refreshFailed": "Refresh failed",
			"ocgo.fetchedAt": "Updated {time}",
			"ocgo.rolling": "5h rolling",
			"ocgo.weekly": "Weekly",
			"ocgo.monthly": "Monthly",
			"ocgo.resetsIn": "resets in {duration}",
			"ocgo.expand": "Show usage details",
			"ocgo.collapse": "Hide usage details",
			"ocgo.menuLabel": "OpenCode Go usage details",
			"ocgo.sep": "·"
		};
		//#endregion
		//#region src/client/index.ts
		/** Dictionary namespace owned by this plugin. */
		const NS = "ocgo";
		/** Required services: slots for the composer tool-row entry, locale for the copy, sessions and the model directories for the live provider read. */
		const inject = [
			"slots",
			"locale",
			"sessions",
			"modelDirectories"
		];
		/**
		* Register the usage chip into the composer tool row next to the model selector.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "@koco-co/dsh-ocgo-usage: dictionaries");
			ctx.inject([
				"slots",
				"conversation",
				"sessions",
				"modelDirectories"
			], (scope) => {
				scope.effect(() => scope.slots.register({
					name: "conversation.input.right",
					id: "ocgo-usage",
					order: 110,
					locale: NS,
					inject: (sessionId) => {
						let directory;
						try {
							directory = scope.modelDirectories.directoryFor(sessionId);
							directory.load().catch(() => {});
						} catch {
							directory = void 0;
						}
						return {
							dockSessionId: sessionId,
							provider: () => {
								if (directory !== void 0) {
									const current = directory.store.getSnapshot().current;
									if (current !== null) return current.provider;
								}
								const binding = scope.sessions.binding(sessionId);
								if (binding === void 0) return void 0;
								return binding.session.projections.faceOf("modelSelection").getSnapshot()?.next?.provider;
							},
							subscribeProvider: (listener) => {
								if (directory === void 0) return () => {};
								return directory.store.subscribe(listener);
							},
							openModelsSettings: () => {
								try {
									scope.get("settingsNavigation")?.open({ section: "models" });
								} catch {}
							}
						};
					}
				}, OcgoDockEntry), "@koco-co/dsh-ocgo-usage: chip registration");
			});
		}
		//#endregion
		exports.OCGO_PROVIDER = OCGO_PROVIDER;
		exports.OcgoDockEntry = OcgoDockEntry;
		exports.apply = apply;
		exports.formatDuration = formatDuration;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map