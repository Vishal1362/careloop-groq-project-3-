import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as signIn, t as authClient } from "./client-1vAx-gM_.mjs";
import { f as HeartPulse, o as ShieldCheck } from "../_libs/lucide-react.mjs";
import { i as Label, n as Button, r as Input, t as BrandMark } from "./skeleton-nDBLm5-T.mjs";
import { t as GROK_PROVIDERS } from "./server-KT9uTARC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-screen-8N3wuI14.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function GoogleIcon() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 24 24",
		className: "size-4",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "currentColor",
			d: "M21.35 11.1h-9.18v2.96h5.27c-.23 1.5-1.78 4.4-5.27 4.4-3.17 0-5.76-2.62-5.76-5.86s2.59-5.86 5.76-5.86c1.8 0 3.01.77 3.7 1.43l2.52-2.43C16.89 4.3 14.7 3.4 12.17 3.4 7.31 3.4 3.4 7.33 3.4 12.2c0 4.87 3.91 8.8 8.77 8.8 5.06 0 8.4-3.55 8.4-8.55 0-.57-.06-1-.14-1.35Z"
		})
	});
}
function XIcon() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 24 24",
		className: "size-4",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "currentColor",
			d: "M14.7 10.3 21.2 3h-1.9l-5.4 6.1L9.4 3H3.5l6.9 10  -7 8h1.9l5.8-6.6L14.7 21h5.9L14.7 10.3Zm-2 2.3-.7-1-5.4-7.6h2.3l4.4 6.2.7 1 5.7 8h-2.3l-4.7-6.6Z"
		})
	});
}
function AuthScreen({ mode }) {
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const isSignup = mode === "signup";
	async function onSubmit(event) {
		event.preventDefault();
		setBusy(true);
		setError("");
		const form = new FormData(event.currentTarget);
		const email = String(form.get("email") ?? "");
		const password = String(form.get("password") ?? "");
		const name = String(form.get("name") ?? "CareLoop user");
		try {
			if (isSignup) {
				const { error: err } = await authClient.signUp.email({
					email,
					password,
					name,
					callbackURL: "/"
				});
				if (err) throw new Error(err.message ?? "Could not create account.");
			} else {
				const { error: err } = await authClient.signIn.email({
					email,
					password,
					callbackURL: "/"
				});
				if (err) throw new Error(err.message ?? "Incorrect email or password.");
			}
			window.location.href = "/";
		} catch (err) {
			setError(err instanceof Error ? err.message : "Something went wrong.");
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "min-h-screen bg-canvas px-4 py-8 md:px-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl overflow-hidden rounded-xl border border-line bg-surface md:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative hidden flex-col justify-between bg-forest p-10 text-forest-fg md:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, { inverted: true }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium tracking-[0.18em] text-forest-muted uppercase",
							children: "Connected care. Accountable action."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "mt-4 font-display text-4xl leading-tight font-medium text-balance",
							children: [
								"Every follow-up.",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"The right next step."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 max-w-sm text-forest-muted",
							children: "A clinician-led workspace that keeps patients, check-ins, referrals and four coordination agents in one loop."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "mt-10 grid grid-cols-2 gap-4 text-sm",
							children: [
								[
									"01",
									"Risk assessment",
									"Structured safety rules"
								],
								[
									"02",
									"Scheduling",
									"Tasks without duplicates"
								],
								[
									"03",
									"Communication",
									"Bounded inbox replies"
								],
								[
									"04",
									"Documentation",
									"Factual summaries"
								]
							].map(([n, t, d]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-md border border-white/10 bg-white/5 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-forest-muted",
										children: n
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "mt-1 block font-medium",
										children: t
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 block text-xs text-forest-muted",
										children: d
									})
								]
							}, n))
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2 text-sm text-forest-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-4" }), "Clinical decisions stay with the care team."]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col justify-center px-6 py-10 sm:px-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-8 md:hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-6 grid size-12 place-items-center rounded-md bg-primary-soft text-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "size-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl font-medium tracking-tight",
						children: isSignup ? "Create your workspace" : "Welcome back"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: isSignup ? "Sign up with email or continue with Google or X. You will choose clinician or patient next." : "Sign in with your CareLoop email, or continue with Google or X."
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 rounded-md border border-urgent/20 bg-urgent-soft px-3 py-2 text-sm text-urgent",
						role: "alert",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-6 space-y-4",
						onSubmit,
						children: [
							isSignup ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "name",
									children: "Your name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "name",
									name: "name",
									required: true,
									maxLength: 100,
									autoComplete: "name"
								})]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "email",
									children: "Email address"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "email",
									name: "email",
									type: "email",
									required: true,
									autoComplete: "username"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "password",
									children: "Password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "password",
									name: "password",
									type: "password",
									required: true,
									minLength: 8,
									maxLength: 128,
									autoComplete: isSignup ? "new-password" : "current-password"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "w-full",
								disabled: busy || false,
								type: "submit",
								children: busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "my-6 flex items-center gap-3 text-xs text-faint",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-line" }),
							"or continue with",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-line" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: GROK_PROVIDERS.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "secondary",
							onClick: () => signIn(provider.providerId, { callbackURL: "/" }),
							children: [provider.label === "Google" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleIcon, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(XIcon, {}), provider.label]
						}, provider.providerId))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 text-sm text-muted",
						children: isSignup ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Already have an account?",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login",
								className: "font-medium text-primary hover:underline",
								children: "Sign in"
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"New here?",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/signup",
								className: "font-medium text-primary hover:underline",
								children: "Create an account"
							})
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-xs text-faint",
						children: "Academic demonstration · fictional patient data only. Your role decides which records you can see."
					})
				]
			})]
		})
	});
}
//#endregion
export { AuthScreen as t };
