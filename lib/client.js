window.__ModuleLoader__.load({
	id: "@koco-co/dsh-ocgo-usage",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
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
		const css = ".I1hnMq_wrap{display:inline-flex;position:relative}.I1hnMq_chip{height:24px;color:var(--dsw-alias-label-primary,#0f1115);cursor:pointer;white-space:nowrap;user-select:none;background:0 0;border:0;border-radius:999px;align-items:center;gap:6px;padding:0 6px 0 8px;font-size:12px;line-height:1;transition:background-color .12s;display:inline-flex}.I1hnMq_chip:hover,.I1hnMq_chipOpen{background:var(--dsw-alias-interactive-bg-hover,#2631480f)}.I1hnMq_seg{align-items:baseline;gap:3px;display:inline-flex}.I1hnMq_segSep{opacity:.45}.I1hnMq_logo{flex:none;display:inline-flex}.I1hnMq_chevron{color:var(--dsw-alias-label-caption,#81858c);flex:none;transition:transform .12s;display:inline-flex}.I1hnMq_chevronOpen{transform:rotate(180deg)}.I1hnMq_segOk{color:#46784e}.I1hnMq_segWarn{color:#a3681f}.I1hnMq_segCrit{color:#a63f3f;font-weight:600}[data-ds-dark-theme] .I1hnMq_segOk{color:#86b58f}[data-ds-dark-theme] .I1hnMq_segWarn{color:#d8a25f}[data-ds-dark-theme] .I1hnMq_segCrit{color:#e08585}.I1hnMq_details{z-index:40;border:1px solid var(--dsw-alias-border-l2,#0000001a);background:var(--dsw-specific-menu,#fff);min-width:220px;color:var(--dsw-alias-label-primary,#0f1115);box-shadow:var(--dsw-shadow-lv3,0 4px 12px #00000014);border-radius:8px;flex-direction:column;gap:6px;padding:8px 10px;font-size:12px;display:flex;position:absolute;bottom:calc(100% + 6px);left:50%;transform:translate(-50%)}.I1hnMq_window{justify-content:space-between;align-items:center;gap:12px;display:flex}.I1hnMq_windowLabel{color:var(--dsw-alias-label-secondary,#61666b);opacity:.9;align-items:center;gap:6px;display:inline-flex}.I1hnMq_windowValue{font-variant-numeric:tabular-nums;align-items:baseline;gap:6px;display:inline-flex}.I1hnMq_windowReset{opacity:.65;font-variant-numeric:tabular-nums;font-size:11px}.I1hnMq_foot{border-top:1px solid var(--dsw-alias-border-l1,#0000000a);justify-content:space-between;align-items:center;gap:8px;padding-top:6px;font-size:11px;display:flex}.I1hnMq_footRight{align-items:center;gap:8px;margin-left:auto;display:inline-flex}.I1hnMq_setBtn{color:var(--dsw-alias-state-business-primary,#3964fe);cursor:pointer;background:0 0;border:0;padding:0;font-size:11px}.I1hnMq_setBtn:hover{text-decoration:underline}.I1hnMq_fetchedAt{opacity:.6}.I1hnMq_refreshBtn{color:var(--dsw-alias-state-business-primary,#3964fe);cursor:pointer;background:0 0;border:0;padding:0;font-size:11px}.I1hnMq_refreshBtn:hover{text-decoration:underline}.I1hnMq_setPanel{flex-direction:column;gap:8px;min-width:260px;display:flex}.I1hnMq_field{flex-direction:column;gap:3px;display:flex}.I1hnMq_fieldLabel{color:var(--dsw-alias-label-secondary,#61666b);opacity:.75;font-variant-numeric:tabular-nums;font-size:11px}.I1hnMq_fieldInput{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2,#0000001a);background:var(--dsw-alias-bg-layer-1,#fff);width:100%;color:var(--dsw-alias-label-primary,#0f1115);font-variant-numeric:tabular-nums;border-radius:6px;outline:none;height:26px;padding:0 8px;font-size:12px}.I1hnMq_fieldInput:focus{border-color:var(--dsw-alias-state-business-primary,#3964fe)}.I1hnMq_setHint{opacity:.55;font-size:11px}.I1hnMq_errorText{color:var(--dsw-alias-state-error-primary,#dc2626);white-space:normal;max-width:240px;font-size:11px}";
		const tagId = "@koco-co/dsh-ocgo-usage/ocgo.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@koco-co/dsh-ocgo-usage";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var ocgo_module_css_default = {
			"chevron": "I1hnMq_chevron",
			"chevronOpen": "I1hnMq_chevronOpen",
			"chip": "I1hnMq_chip",
			"chipOpen": "I1hnMq_chipOpen",
			"details": "I1hnMq_details",
			"errorText": "I1hnMq_errorText",
			"fetchedAt": "I1hnMq_fetchedAt",
			"field": "I1hnMq_field",
			"fieldInput": "I1hnMq_fieldInput",
			"fieldLabel": "I1hnMq_fieldLabel",
			"foot": "I1hnMq_foot",
			"footRight": "I1hnMq_footRight",
			"logo": "I1hnMq_logo",
			"refreshBtn": "I1hnMq_refreshBtn",
			"seg": "I1hnMq_seg",
			"segCrit": "I1hnMq_segCrit",
			"segOk": "I1hnMq_segOk",
			"segSep": "I1hnMq_segSep",
			"segWarn": "I1hnMq_segWarn",
			"setBtn": "I1hnMq_setBtn",
			"setHint": "I1hnMq_setHint",
			"setPanel": "I1hnMq_setPanel",
			"window": "I1hnMq_window",
			"windowLabel": "I1hnMq_windowLabel",
			"windowReset": "I1hnMq_windowReset",
			"windowValue": "I1hnMq_windowValue",
			"wrap": "I1hnMq_wrap"
		};
		//#endregion
		//#region src/client/OcgoDockEntry.tsx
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
		/** Poll interval for the host usage snapshot. */
		const POLL_MS = 1e4;
		/** The masked-prefix shown before the last-4 tail of a secret. */
		const MASK = "••••";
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
			refresh: () => ocgoFetch("/api/ocgo-usage/refresh"),
			config: () => ocgoFetch("/api/ocgo-usage/config"),
			writeConfig: (partial) => ocgoFetch("/api/ocgo-usage/config", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(partial)
			})
		};
		/** Short window label: 5h / wk / mo. */
		const WINDOW_LABELS = {
			rolling: "5h",
			weekly: "wk",
			monthly: "mo"
		};
		/** Full window label key for the detail panel. */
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
		/** Detect dark mode via DSH body attribute. */
		function useDarkMode() {
			const [dark, setDark] = (0, react.useState)(() => {
				if (typeof document === "undefined") return false;
				return document.body.hasAttribute("data-ds-dark-theme");
			});
			(0, react.useEffect)(() => {
				const el = document.body;
				if (!el) return;
				const observer = new MutationObserver(() => {
					setDark(el.hasAttribute("data-ds-dark-theme"));
				});
				observer.observe(el, {
					attributes: true,
					attributeFilter: ["data-ds-dark-theme"]
				});
				return () => observer.disconnect();
			}, []);
			return dark;
		}
		/** The official OpenCode Go logo mark, inlined to avoid extra asset requests. */
		function OcgoLogo() {
			if (useDarkMode()) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				className: ocgo_module_css_default.logo,
				width: "22",
				height: "12",
				viewBox: "0 0 54 30",
				fill: "none",
				xmlns: "http://www.w3.org/2000/svg",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						width: "100%",
						height: "100%",
						fill: "#2c2c2e"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M24 30H0V0H24V6H6V24H18V18H12V12H24V30Z",
						fill: "#e6edf3"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M12 18H18V24H6V12H12V18Z",
						fill: "#646464"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M48 12V24H36V12H48Z",
						fill: "#646464"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M54 30H30V0H54V30ZM36 24H48V6H36V24Z",
						fill: "#e6edf3"
					})
				]
			});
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
						d: "M24 30H0V0H24V6H6V24H18V18H12V12H24V30Z",
						fill: "#211E1E"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M12 18H18V24H6V12H12V18Z",
						fill: "#CFCECD"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M48 12V24H36V12H48Z",
						fill: "#CFCECD"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M54 30H30V0H54V30ZM36 24H48V6H36V24Z",
						fill: "#211E1E"
					})
				]
			});
		}
		/** Render one window segment: compact `· 5h 23%`, full `· 5h 23% (3h 25m)`. */
		function WindowSegment(props) {
			const { window, sep, compact = false } = props;
			const cls = severityClass(window);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: ocgo_module_css_default.seg,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ocgo_module_css_default.segSep,
					children: sep
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: cls,
					children: [
						WINDOW_LABELS[window.kind],
						" ",
						window.percent,
						"%",
						!compact ? ` (${formatDuration(window.resetInSec)})` : ""
					]
				})]
			});
		}
		/** The masked display text for one secret field: `••••abcd`. */
		function maskedText(secret) {
			if (secret === void 0 || !secret.set || secret.tail.length === 0) return "";
			return `${MASK}${secret.tail}`;
		}
		/** Which key source is active, as the editor explains it. */
		function keySourceLine(config, t) {
			if (config === null) return "";
			if (config.manual.set) return t("ocgo.manualActive", { tail: config.manual.tail });
			if (config.auto.set) return t("ocgo.autoFound", { tail: config.auto.tail });
			return t("ocgo.autoMissing");
		}
		/** The API-key editor shared by the error state and the Set panel. */
		function KeyPanel(props) {
			const { config, draft, saving, error, t } = props;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: ocgo_module_css_default.setPanel,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ocgo_module_css_default.setHint,
						children: keySourceLine(config, t)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: ocgo_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ocgo_module_css_default.fieldLabel,
							children: t("ocgo.apiKey")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							className: ocgo_module_css_default.fieldInput,
							value: draft,
							placeholder: "oc_sk_…",
							spellCheck: false,
							autoComplete: "off",
							"data-testid": "ocgo-key-input",
							onChange: (event) => {
								props.onDraft(event.target.value);
							},
							onFocus: (event) => {
								if (event.target.value.startsWith(MASK)) event.target.select();
							}
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ocgo_module_css_default.setHint,
						children: t("ocgo.apiKeyHint")
					}),
					error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: `${ocgo_module_css_default.setHint} ${ocgo_module_css_default.errorText}`,
						"data-testid": "ocgo-save-error",
						children: t("ocgo.saveFailed", { message: error })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: ocgo_module_css_default.foot,
						children: [config?.manual.set ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: ocgo_module_css_default.setBtn,
							onClick: props.onClear,
							disabled: saving,
							children: t("ocgo.clearManual")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ocgo_module_css_default.footRight,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: ocgo_module_css_default.refreshBtn,
								onClick: props.onSave,
								disabled: saving,
								children: saving ? t("ocgo.saving") : t("ocgo.save")
							})
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: ocgo_module_css_default.setHint,
						children: t("ocgo.setHint")
					})
				]
			});
		}
		/**
		* The OpenCode Go usage chip: polls the host snapshot, renders the three
		* windows inline, and expands into a detail panel on click.
		* @param props - the composed dock entry props.
		*/
		function OcgoDockEntry(props) {
			const { provider: injectedProvider, subscribeProvider: injectedSubscribeProvider } = props;
			const [view, setView] = (0, react.useState)(null);
			const [open, setOpen] = (0, react.useState)(false);
			const [mode, setMode] = (0, react.useState)("view");
			const [config, setConfig] = (0, react.useState)(null);
			const [keyDraft, setKeyDraft] = (0, react.useState)("");
			const [saving, setSaving] = (0, react.useState)(false);
			const [saveError, setSaveError] = (0, react.useState)(null);
			const wrapRef = (0, react.useRef)(null);
			const inflightSave = (0, react.useRef)(null);
			const subscribeProvider = (0, react.useCallback)((onStoreChange) => {
				if (injectedSubscribeProvider === void 0) return () => {};
				try {
					return injectedSubscribeProvider(onStoreChange);
				} catch {
					return () => {};
				}
			}, [injectedSubscribeProvider]);
			const readProvider = (0, react.useCallback)(() => {
				try {
					return injectedProvider?.();
				} catch {
					return;
				}
			}, [injectedProvider]);
			const visible = isOpenCodeGo((0, react.useSyncExternalStore)(subscribeProvider, readProvider, () => void 0));
			const pollNow = (0, react.useCallback)(() => {
				let live = true;
				ocgoApi.view().then((snapshot) => {
					if (live) setView(snapshot);
				}, () => {
					if (live) setView(null);
				});
				return () => {
					live = false;
				};
			}, []);
			(0, react.useEffect)(() => {
				if (!visible) return;
				const cleanup = pollNow();
				const timer = window.setInterval(pollNow, POLL_MS);
				const onVisibility = () => {
					if (document.visibilityState === "visible") pollNow();
				};
				document.addEventListener("visibilitychange", onVisibility);
				return () => {
					cleanup();
					window.clearInterval(timer);
					document.removeEventListener("visibilitychange", onVisibility);
				};
			}, [pollNow, visible]);
			/** Load the masked config into the editor draft. */
			const loadConfig = (0, react.useCallback)(() => {
				ocgoApi.config().then((snapshot) => {
					setConfig(snapshot);
					setKeyDraft(maskedText(snapshot.manual));
				}, () => {
					setConfig(null);
					setKeyDraft("");
				});
			}, []);
			/**
			* Validate and persist the API-key draft. Resolves true when the panel can
			* close (nothing to write, or the write succeeded) and false while the
			* error must stay visible. Concurrent calls share one request.
			*/
			const saveConfig = (0, react.useCallback)(() => {
				if (inflightSave.current !== null) return inflightSave.current;
				const current = config;
				const draft = keyDraft.trim();
				if (current === null ? draft.length === 0 : draft === maskedText(current.manual)) {
					setSaveError(null);
					return Promise.resolve(true);
				}
				const body = { apiKey: draft.length === 0 ? null : draft };
				setSaving(true);
				setSaveError(null);
				const promise = ocgoApi.writeConfig(body).then((snapshot) => {
					setConfig(snapshot);
					setKeyDraft(maskedText(snapshot.manual));
					Promise.resolve(pollNow());
					return true;
				}).catch((error) => {
					setSaveError(error instanceof Error ? error.message : String(error));
					return false;
				}).finally(() => {
					setSaving(false);
					inflightSave.current = null;
				});
				inflightSave.current = promise;
				return promise;
			}, [
				config,
				keyDraft,
				pollNow
			]);
			/** Save and close when the write succeeded; on failure keep the editor open. */
			const submit = (0, react.useCallback)(() => {
				saveConfig().then((ok) => {
					if (!ok) return;
					setOpen(false);
					setMode("view");
					setSaveError(null);
				});
			}, [saveConfig]);
			/** Remove the manual override, reverting to the automatic DSH key. */
			const clearManual = (0, react.useCallback)(() => {
				if (inflightSave.current !== null) return;
				setSaving(true);
				setSaveError(null);
				const promise = ocgoApi.writeConfig({ apiKey: null }).then((snapshot) => {
					setConfig(snapshot);
					setKeyDraft("");
					Promise.resolve(pollNow());
					return true;
				}).catch((error) => {
					setSaveError(error instanceof Error ? error.message : String(error));
					return false;
				}).finally(() => {
					setSaving(false);
					inflightSave.current = null;
				});
				inflightSave.current = promise;
			}, [pollNow]);
			/** Close the panel; in set mode this acts as confirm (save then close). */
			const closePanel = (0, react.useCallback)(() => {
				if (mode === "set") {
					submit();
					return;
				}
				setOpen(false);
				setMode("view");
			}, [mode, submit]);
			/** Open the editor (used by the Set button and the error chip). */
			const openSet = (0, react.useCallback)(() => {
				setMode("set");
				setOpen(true);
				setSaveError(null);
				loadConfig();
			}, [loadConfig]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const onPointerDown = (event) => {
					const target = event.target;
					if (target !== null && wrapRef.current !== null && !wrapRef.current.contains(target)) closePanel();
				};
				const onKeyDown = (event) => {
					if (event.key === "Escape") closePanel();
				};
				document.addEventListener("pointerdown", onPointerDown);
				document.addEventListener("keydown", onKeyDown);
				return () => {
					document.removeEventListener("pointerdown", onPointerDown);
					document.removeEventListener("keydown", onKeyDown);
				};
			}, [open, closePanel]);
			const refresh = () => {
				ocgoApi.refresh().then((snapshot) => {
					setView(snapshot);
				}, () => {});
			};
			const t = props.t;
			const sep = ` ${t("ocgo.sep")} `;
			if (!visible) return null;
			const error = view === null ? {
				code: "fetch",
				message: t("ocgo.error", { code: "fetch" })
			} : view.error !== void 0 ? {
				code: view.error,
				message: view.message ?? t("ocgo.error", { code: view.error })
			} : null;
			const keyPanel = /* @__PURE__ */ (0, react_jsx_runtime.jsx)(KeyPanel, {
				config,
				draft: keyDraft,
				saving,
				error: saveError,
				t,
				onDraft: setKeyDraft,
				onSave: submit,
				onClear: clearManual
			});
			if (error !== null) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: ocgo_module_css_default.wrap,
				ref: wrapRef,
				"data-testid": "ocgo-chip-error",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: open ? `${ocgo_module_css_default.chip} ${ocgo_module_css_default.chipOpen}` : ocgo_module_css_default.chip,
					onClick: () => {
						if (open) closePanel();
						else openSet();
					},
					title: `${error.message}\n${t("ocgo.set")}`,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(OcgoLogo, {}),
						" <err:",
						error.code,
						">"
					]
				}), open && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ocgo_module_css_default.details,
					children: keyPanel
				})]
			});
			const snapshot = view;
			const windows = [
				snapshot.rolling,
				snapshot.weekly,
				snapshot.monthly
			].filter((w) => w !== void 0);
			if (windows.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: ocgo_module_css_default.chip,
				onClick: refresh,
				title: t("ocgo.refresh"),
				"data-testid": "ocgo-chip-empty",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(OcgoLogo, {}),
					" ",
					t("ocgo.unavailable")
				]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: ocgo_module_css_default.wrap,
				ref: wrapRef,
				"data-testid": "ocgo-chip",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: open ? `${ocgo_module_css_default.chip} ${ocgo_module_css_default.chipOpen}` : ocgo_module_css_default.chip,
					onClick: () => {
						if (open) closePanel();
						else setOpen(true);
					},
					title: open ? t("ocgo.collapse") : t("ocgo.expand"),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(OcgoLogo, {}),
						windows.map((w) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WindowSegment, {
							window: w,
							sep,
							compact: true
						}, w.kind)),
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
				}), open && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: ocgo_module_css_default.details,
					children: mode === "set" ? keyPanel : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [windows.map((w) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: ocgo_module_css_default.window,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: ocgo_module_css_default.windowLabel,
							children: w.status === "rate-limited" ? t("ocgo.rateLimited") : t(WINDOW_TITLE_KEYS[w.kind])
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: ocgo_module_css_default.windowValue,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: severityClass(w),
								children: [w.percent, "%"]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ocgo_module_css_default.windowReset,
								children: t("ocgo.resetsIn", { duration: formatDuration(w.resetInSec) })
							})]
						})]
					}, w.kind)), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: ocgo_module_css_default.foot,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: ocgo_module_css_default.setBtn,
							onClick: openSet,
							children: t("ocgo.set")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: ocgo_module_css_default.footRight,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: ocgo_module_css_default.refreshBtn,
								onClick: refresh,
								children: t("ocgo.refresh")
							}), snapshot.updatedAt !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: ocgo_module_css_default.fetchedAt,
								children: t("ocgo.fetchedAt", { time: formatClock(snapshot.updatedAt) })
							})]
						})]
					})] })
				})]
			});
		}
		//#endregion
		//#region src/client/locales.ts
		/** Chinese copy. */
		const zh = {
			"ocgo.unavailable": "用量不可用",
			"ocgo.error": "查询失败：{code}",
			"ocgo.noconfig": "未找到 API Key：请先在 DSH 中配置 opencode-go 模型（会自动读取 OPENCODE_GO_API_KEY）",
			"ocgo.refresh": "刷新",
			"ocgo.fetchedAt": "upd {time}",
			"ocgo.rolling": "5h 滚动",
			"ocgo.weekly": "每周",
			"ocgo.monthly": "每月",
			"ocgo.rateLimited": "已限流",
			"ocgo.resetsIn": "剩余 {duration}",
			"ocgo.expand": "展开用量详情",
			"ocgo.collapse": "收起",
			"ocgo.sep": "·",
			"ocgo.set": "设置",
			"ocgo.save": "保存",
			"ocgo.saving": "验证中…",
			"ocgo.clearManual": "清除手动 Key",
			"ocgo.apiKey": "API Key",
			"ocgo.apiKeyHint": "留空则使用 DSH 中为 opencode-go 配置的 Key，保存前会先验证。",
			"ocgo.autoFound": "已从 DSH 自动读取：••••{tail}",
			"ocgo.autoMissing": "DSH 中未找到 OPENCODE_GO_API_KEY",
			"ocgo.manualActive": "手动 Key 生效：••••{tail}",
			"ocgo.saveFailed": "保存失败：{message}",
			"ocgo.setHint": "点击外部或按 Esc 保存"
		};
		/** English copy. */
		const en = {
			"ocgo.unavailable": "usage unavailable",
			"ocgo.error": "Query failed: {code}",
			"ocgo.noconfig": "No API key found: configure an opencode-go model in DSH first (OPENCODE_GO_API_KEY is read automatically)",
			"ocgo.refresh": "Refresh",
			"ocgo.fetchedAt": "upd {time}",
			"ocgo.rolling": "5h Rolling",
			"ocgo.weekly": "Weekly",
			"ocgo.monthly": "Monthly",
			"ocgo.rateLimited": "rate-limited",
			"ocgo.resetsIn": "resets in {duration}",
			"ocgo.expand": "Show usage details",
			"ocgo.collapse": "Collapse",
			"ocgo.sep": "·",
			"ocgo.set": "Set",
			"ocgo.save": "Save",
			"ocgo.saving": "Checking…",
			"ocgo.clearManual": "Clear manual key",
			"ocgo.apiKey": "API Key",
			"ocgo.apiKeyHint": "Leave empty to use the key DSH configured for opencode-go; it is validated before saving.",
			"ocgo.autoFound": "Read from DSH: ••••{tail}",
			"ocgo.autoMissing": "OPENCODE_GO_API_KEY not found in DSH",
			"ocgo.manualActive": "Manual key active: ••••{tail}",
			"ocgo.saveFailed": "Save failed: {message}",
			"ocgo.setHint": "click outside or press Esc to save"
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