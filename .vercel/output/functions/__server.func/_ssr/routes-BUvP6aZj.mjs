import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as createServerFn } from "./ssr.mjs";
import { B as string, L as object, M as discriminatedUnion, O as _enum, P as literal } from "../_libs/@better-auth/core+[...].mjs";
import { i as signOut } from "./client-1vAx-gM_.mjs";
import { S as Activity, _ as Check, a as Stethoscope, b as ArrowUpRight, c as Search, d as Menu, f as HeartPulse, g as ChevronDown, h as ClipboardList, l as Plus, m as Download, n as Users, o as ShieldCheck, p as FileText, r as UserRound, s as Send, t as X, u as Network, v as CalendarDays, x as ArrowRight, y as Bell } from "../_libs/lucide-react.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { a as DialogOverlay$1, i as DialogDescription$1, n as DialogClose, o as DialogPortal, r as DialogContent$1, s as DialogTitle$1, t as Dialog$1 } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { a as Skeleton, c as formatStamp, d as useCurrentUserState, i as Label, l as initials, n as Button, o as cn, r as Input, s as formatDay, t as BrandMark, u as useCurrentUser } from "./skeleton-nDBLm5-T.mjs";
import { n as number } from "../_libs/zod.mjs";
import { a as hasGateSessionMarker } from "./server-KT9uTARC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as createSsrRpc } from "./router-CZYO1gZl.mjs";
import { t as authMiddleware } from "./middleware-BKtAE71i.mjs";
import { a as SelectItemIndicator, c as SelectTrigger$1, i as SelectItem$1, l as SelectValue$1, n as SelectContent$1, o as SelectItemText, r as SelectIcon, s as SelectPortal, t as Select$1, u as SelectViewport } from "../_libs/@radix-ui/react-select+[...].mjs";
import { i as Trigger, n as List, r as Root2, t as Content } from "../_libs/radix-ui__react-tabs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BUvP6aZj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var getWorkspace = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("fc8d1473b060939ae6321d0681e82447411e5d0374edb34369c052ff58d09842"));
var createProfile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(object({
	name: string().trim().min(1).max(100),
	role: _enum(["clinician", "patient"]),
	accessCode: string().trim().max(12).optional()
})).handler(createSsrRpc("a02205853e8086dbdd63e8e74f4792ab75b0641025ce6901af4a64232d56e016"));
var CareAction = discriminatedUnion("action", [
	object({ action: literal("seed") }),
	object({
		action: literal("intake"),
		name: string(),
		age: number(),
		diagnosis: string(),
		medication: string(),
		clinician: string()
	}),
	object({
		action: literal("checkin"),
		patientId: string(),
		severity: number(),
		adherence: _enum([
			"Taken",
			"Missed",
			"Not prescribed"
		]),
		redFlag: _enum([
			"None",
			"Difficulty breathing",
			"Chest pain",
			"Fainting"
		]),
		note: string().optional()
	}),
	object({
		action: literal("resolve"),
		patientId: string(),
		risk: _enum([
			"Routine",
			"Watch",
			"Urgent"
		]),
		note: string()
	}),
	object({
		action: literal("task"),
		patientId: string(),
		id: string()
	}),
	object({
		action: literal("referral"),
		patientId: string(),
		provider: string(),
		reason: string(),
		date: string()
	}),
	object({
		action: literal("referral_status"),
		patientId: string(),
		id: string(),
		status: _enum([
			"Requested",
			"Scheduled",
			"Completed",
			"Cancelled"
		])
	}),
	object({
		action: literal("message"),
		patientId: string(),
		body: string()
	}),
	object({
		action: literal("remind"),
		patientId: string()
	}),
	object({
		action: literal("run"),
		patientId: string()
	}),
	object({
		action: literal("chat"),
		patientId: string(),
		text: string()
	})
]);
var careAction = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(CareAction).handler(createSsrRpc("f34f652473ff6638e677ebe2e64303062ee338ef3c02e805c61a5ae0526cd426"));
var extractIntake = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(object({ text: string().trim().min(1).max(6e3) })).handler(createSsrRpc("a75cf01052a573a361c495379f397b0ed47a39a916ab1ac91a50671b782ce2f7"));
var testAiConnection = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("080ffa00b2f6fc839072fafe4091d9754ac502df9e82797ab146bef2722a1698"));
function Onboarding({ defaultName, onReady }) {
	const [role, setRole] = (0, import_react.useState)("clinician");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function onSubmit(event) {
		event.preventDefault();
		setBusy(true);
		const form = new FormData(event.currentTarget);
		try {
			onReady(await createProfile({ data: {
				name: String(form.get("name") ?? defaultName),
				role,
				accessCode: String(form.get("accessCode") ?? "") || void 0
			} }));
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not finish setup.");
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-screen items-center justify-center bg-canvas px-4 py-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit,
			className: "w-full max-w-lg rounded-xl border border-line bg-surface p-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-8 font-display text-3xl font-medium tracking-tight",
					children: "How will you use CareLoop?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Clinicians get a full coordination workspace with four sample patients. Patients see only their linked care record."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 grid gap-3 sm:grid-cols-2",
					children: [{
						id: "clinician",
						title: "Clinician",
						copy: "Manage the roster, reviews, referrals and agents.",
						icon: Stethoscope
					}, {
						id: "patient",
						title: "Patient",
						copy: "Check in, message the coordinator, track next steps.",
						icon: UserRound
					}].map((option) => {
						const Icon = option.icon;
						const active = role === option.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setRole(option.id),
							className: `rounded-lg border p-4 text-left transition-colors ${active ? "border-primary bg-primary-soft" : "border-line bg-surface hover:bg-canvas"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5 text-primary" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "mt-3 block text-sm",
									children: option.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-xs text-muted",
									children: option.copy
								})
							]
						}, option.id);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "setup-name",
							children: "Display name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "setup-name",
							name: "name",
							defaultValue: defaultName,
							required: true,
							maxLength: 100
						})]
					}), role === "patient" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "access-code",
								children: "Clinician access code (optional)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "access-code",
								name: "accessCode",
								maxLength: 12,
								placeholder: "e.g. 7K2M9Q",
								className: "uppercase"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-faint",
								children: "Leave blank to open a personal demo record. Use a code from a clinician to join their roster."
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-faint",
						children: "Sample patients Ananya, Rajesh, Fatima and Vikram will be loaded so you can demonstrate the full care loop immediately."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-6 w-full",
					disabled: busy,
					type: "submit",
					children: busy ? "Preparing workspace…" : "Enter CareLoop"
				})
			]
		})
	});
}
var subscribeToNothing = () => () => {};
var noGateSessionOnServer = () => false;
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of) and the session is not
* gate-materialized — behind the gate the next request signs the viewer
* straight back in, so a sign-out control there is a broken loop.
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const gateSession = (0, import_react.useSyncExternalStore)(subscribeToNothing, hasGateSessionMarker, noGateSessionOnServer);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			!gateSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
var NAV_ITEMS = [
	{
		id: "overview",
		label: "Care overview"
	},
	{
		id: "patients",
		label: "Patients"
	},
	{
		id: "tasks",
		label: "Follow-up tasks"
	},
	{
		id: "referrals",
		label: "Referrals"
	},
	{
		id: "audit",
		label: "Audit trail"
	},
	{
		id: "agents",
		label: "Agent activity"
	},
	{
		id: "accounts",
		label: "Access codes"
	},
	{
		id: "guide",
		label: "Project guide"
	}
];
var badgeVariants = cva("inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-medium", {
	variants: { tone: {
		routine: "border-ok/20 bg-ok-soft text-ok",
		watch: "border-watch/20 bg-watch-soft text-watch",
		urgent: "border-urgent/20 bg-urgent-soft text-urgent",
		muted: "border-line bg-surface-2 text-muted"
	} },
	defaultVariants: { tone: "muted" }
});
function Badge({ className, tone, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn(badgeVariants({
			tone,
			className
		})),
		...props
	});
}
function RiskBadge({ value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		tone: value === "Urgent" ? "urgent" : value === "Watch" ? "watch" : "routine",
		children: value
	});
}
function Card({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("rounded-lg border border-line bg-surface p-5 text-ink shadow-none", className),
		...props
	});
}
function CardHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("mb-4 flex items-start justify-between gap-3", className),
		...props
	});
}
function CardTitle({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: cn("font-display text-lg font-medium tracking-tight", className),
		...props
	});
}
function CardDescription({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: cn("text-sm text-muted", className),
		...props
	});
}
var Dialog = Dialog$1;
function DialogOverlay({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, {
		className: cn("fixed inset-0 z-50 bg-forest/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
		...props
	});
}
function DialogContent({ className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
		className: cn("fixed top-1/2 left-1/2 z-50 grid w-[min(100%-1.5rem,40rem)] max-h-[90vh] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-line bg-surface p-6 text-ink shadow-lg", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
			className: "absolute top-4 right-4 rounded-sm p-1 text-muted hover:bg-surface-2 hover:text-ink",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function DialogTitle({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
		className: cn("font-display text-xl font-medium tracking-tight", className),
		...props
	});
}
function DialogDescription({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
		className: cn("mt-1 text-sm text-muted", className),
		...props
	});
}
var Select = Select$1;
var SelectValue = SelectValue$1;
function SelectTrigger({ className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectTrigger$1, {
		className: cn("flex h-11 w-full items-center justify-between gap-2 rounded-md border border-line bg-surface px-3 text-sm text-ink", "focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectIcon, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-4 text-muted" }) })]
	});
}
function SelectContent({ className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectPortal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent$1, {
		className: cn("z-50 min-w-32 overflow-hidden rounded-md border border-line bg-surface text-ink shadow-md", className),
		position: "popper",
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectViewport, {
			className: "p-1",
			children
		})
	}) });
}
function SelectItem({ className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem$1, {
		className: cn("relative flex h-10 cursor-pointer items-center rounded-sm px-8 text-sm outline-none", "focus:bg-primary-soft focus:text-ink data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
		...props,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItemIndicator, {
			className: "absolute left-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItemText, { children })]
	});
}
var Sheet = Dialog$1;
function SheetContent({ className, children, side = "left", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, { className: "fixed inset-0 z-50 bg-forest/40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
		className: cn("fixed z-50 flex h-full w-[min(20rem,90vw)] flex-col bg-surface p-5 text-ink shadow-lg", side === "left" ? "inset-y-0 left-0" : "inset-y-0 right-0", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
			className: "absolute top-4 right-4 rounded-sm p-1 text-muted hover:bg-surface-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function Table({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "w-full overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
			className: cn("w-full caption-bottom text-sm", className),
			...props
		})
	});
}
function TableHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
		className: cn("[&_tr]:border-b [&_tr]:border-line", className),
		...props
	});
}
function TableBody({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
		className: cn("[&_tr:last-child]:border-0", className),
		...props
	});
}
function TableRow({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
		className: cn("border-b border-line", className),
		...props
	});
}
function TableHead({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
		className: cn("h-10 px-3 text-left text-xs font-medium tracking-wide text-muted uppercase", className),
		...props
	});
}
function TableCell({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
		className: cn("px-3 py-3.5 align-middle text-muted", className),
		...props
	});
}
var Tabs = Root2;
function TabsList({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
		className: cn("inline-flex h-11 items-center gap-1 rounded-md bg-surface-2 p-1 text-muted", className),
		...props
	});
}
function TabsTrigger({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trigger, {
		className: cn("inline-flex h-9 items-center justify-center rounded-sm px-3 text-sm font-medium", "transition-colors data-[state=active]:bg-surface data-[state=active]:text-ink", className),
		...props
	});
}
function TabsContent({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content, {
		className: cn("mt-4 outline-none", className),
		...props
	});
}
function Textarea({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		className: cn("flex min-h-24 w-full rounded-md border border-line bg-surface px-3 py-2.5 text-sm text-ink", "placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40", "disabled:cursor-not-allowed disabled:opacity-50", className),
		...props
	});
}
var ICONS = {
	overview: Activity,
	patients: Users,
	tasks: ClipboardList,
	referrals: Network,
	audit: ShieldCheck,
	agents: Network,
	accounts: Users,
	guide: FileText
};
function errMsg(error) {
	return error instanceof Error ? error.message : "Could not complete the request.";
}
function Workspace({ data, refresh }) {
	const profile = data.profile;
	const isClinician = profile.role === "clinician";
	const [view, setView] = (0, import_react.useState)("overview");
	const [mode, setMode] = (0, import_react.useState)(isClinician ? "clinician" : "patient");
	const [query, setQuery] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("All patients");
	const [selected, setSelected] = (0, import_react.useState)(profile.linkedPatientId ?? data.patients[0]?.id ?? null);
	const [modal, setModal] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const [severity, setSeverity] = (0, import_react.useState)("2");
	const [adherence, setAdherence] = (0, import_react.useState)("Taken");
	const [redFlag, setRedFlag] = (0, import_react.useState)("None");
	const [note, setNote] = (0, import_react.useState)("");
	const [reviewRisk, setReviewRisk] = (0, import_react.useState)("Watch");
	const [intakeDraft, setIntakeDraft] = (0, import_react.useState)({
		name: "",
		age: "",
		diagnosis: "",
		medication: "",
		clinician: ""
	});
	const [chatText, setChatText] = (0, import_react.useState)("");
	const patients = data.patients;
	const urgent = patients.filter((p) => p.risk === "Urgent");
	const pending = data.tasks.filter((t) => t.status === "Pending");
	const patientId = mode === "patient" ? selected || patients[0]?.id || "" : selected || "";
	const current = patients.find((p) => p.id === (mode === "patient" ? patientId : selected));
	const visible = patients.filter((p) => (filter === "All patients" || p.risk === filter) && (p.name + " " + p.diagnosis).toLowerCase().includes(query.toLowerCase()));
	const nameOf = (id) => patients.find((p) => p.id === id)?.name ?? "Care workspace";
	async function act(payload, success) {
		setBusy(true);
		try {
			const result = await careAction({ data: payload });
			await refresh();
			if (result.agentWarning) toast.warning(result.agentWarning);
			else toast.success(success ?? "Saved successfully");
			return true;
		} catch (error) {
			toast.error(errMsg(error));
			return false;
		} finally {
			setBusy(false);
		}
	}
	function openPatient(id) {
		setSelected(id);
		setModal("patient");
		setNote("");
	}
	function exportRecords() {
		const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "careloop-records.json";
		a.click();
		URL.revokeObjectURL(url);
	}
	const nav = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "flex flex-col gap-1",
		children: NAV_ITEMS.map((item) => {
			const Icon = ICONS[item.id];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => {
					setView(item.id);
					setMode("clinician");
					setMenuOpen(false);
				},
				className: cn("flex h-11 items-center gap-3 rounded-md px-3 text-sm", view === item.id && mode === "clinician" ? "bg-primary-soft font-medium text-primary" : "text-muted hover:bg-canvas hover:text-ink"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-[18px]" }),
					item.label,
					item.id === "overview" && urgent.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-auto rounded-sm bg-urgent px-1.5 text-xs text-primary-fg tabular-nums",
						children: urgent.length
					}) : null
				]
			}, item.id);
		})
	});
	const sidebar = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 mb-3 px-3 text-[11px] font-medium tracking-[0.16em] text-faint uppercase",
				children: "Care coordination"
			}),
			isClinician ? nav : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 text-sm text-muted",
				children: "Patient workspace"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-auto pt-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-4 text-primary" }), "Human-led care"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs leading-relaxed text-muted",
						children: "Every critical decision stays with the clinician."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 border-t border-line pt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
					})
				]
			})
		]
	});
	const heading = mode === "patient" ? "Your care, connected." : NAV_ITEMS.find((n) => n.id === view)?.label ?? "Care overview";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-canvas text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: "fixed inset-y-0 left-0 hidden w-60 border-r border-line bg-surface p-6 md:flex",
				children: sidebar
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "md:ml-60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface px-4 md:h-[4.5rem] md:px-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "icon",
								className: "md:hidden",
								onClick: () => setMenuOpen(true),
								"aria-label": "Open menu",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "hidden text-sm text-muted sm:inline",
								children: [
									"Workspace ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-2 text-faint",
										children: "/"
									}),
									mode === "patient" ? "Patient experience" : heading
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-lg md:hidden",
								children: "CareLoop"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden rounded-sm border border-line bg-canvas px-2 py-1 text-[10px] tracking-wide text-muted uppercase sm:inline",
								children: "Demo · fictional data"
							}),
							isClinician ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: mode === "patient" ? "Patient experience" : "Clinician workspace",
								onValueChange: (value) => {
									setMode(value === "Patient experience" ? "patient" : "clinician");
									setModal("");
									if (value === "Patient experience" && !selected) setSelected(patients[0]?.id ?? null);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									className: "h-9 w-[10.5rem] text-xs md:w-48",
									"aria-label": "Workspace mode",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "Clinician workspace",
									children: "Clinician workspace"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "Patient experience",
									children: "Patient experience"
								})] })]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "md:hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "mx-auto max-w-[1600px] px-4 py-6 md:px-8 md:py-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-6 flex flex-wrap items-end justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-medium tracking-[0.16em] text-faint uppercase",
									children: "Post-consultation care"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "mt-1 font-display text-3xl font-medium tracking-tight",
									children: heading
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 max-w-xl text-sm text-muted",
									children: mode === "patient" ? "Share an update and keep track of your follow-up plan." : view === "overview" ? "A clear view of your patients. A next step for every care journey." : "Keep every step of follow-up connected to the care team."
								})
							] }), mode === "clinician" && view !== "guide" && view !== "agents" && view !== "accounts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => setModal("intake"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Add patient"]
							}) : null]
						}),
						!patients.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "flex flex-col items-center py-16 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "size-10 text-primary" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-4 font-display text-2xl",
									children: "Your care workspace is ready"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 max-w-md text-sm text-muted",
									children: "Load four fictional patients to demonstrate the complete care workflow, or add your own fictional case."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "mt-6",
									disabled: busy,
									onClick: () => act({ action: "seed" }, "Fictional care records loaded"),
									children: "Load sample care records"
								})
							]
						}) : mode === "patient" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientExperience, {
							data,
							patientId,
							onSelect: setSelected,
							isClinician,
							busy,
							severity,
							setSeverity,
							adherence,
							setAdherence,
							redFlag,
							setRedFlag,
							note,
							setNote,
							chatText,
							setChatText,
							onCheckin: async () => {
								const p = patients.find((x) => x.id === patientId);
								if (!p) return;
								if (await act({
									action: "checkin",
									patientId: p.id,
									severity: Number(severity),
									adherence,
									redFlag,
									note
								})) setNote("");
							},
							onChat: async () => {
								const p = patients.find((x) => x.id === patientId);
								if (!p) return;
								if (await act({
									action: "chat",
									patientId: p.id,
									text: chatText
								}, "Reply saved to your care inbox")) setChatText("");
							},
							nameOf
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							view === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Overview, {
								data,
								urgent,
								pending,
								visible,
								query,
								setQuery,
								filter,
								setFilter,
								onOpen: openPatient,
								nameOf,
								onSeeTasks: () => setView("tasks")
							}),
							view === "patients" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientTable, {
								patients: visible,
								query,
								setQuery,
								filter,
								setFilter,
								onOpen: openPatient
							}) }),
							view === "tasks" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
								defaultValue: "Pending",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
									value: "Pending",
									children: [
										"Open (",
										pending.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
									value: "Completed",
									children: "Completed"
								})] }), ["Pending", "Completed"].map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
									value: status,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TaskList, {
										tasks: data.tasks.filter((t) => t.status === status),
										nameOf,
										busy,
										canComplete: isClinician && mode === "clinician",
										onComplete: (task) => act({
											action: "task",
											patientId: task.patientId,
											id: task.id
										})
									})
								}, status))]
							}) }),
							view === "referrals" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Cross-provider referrals" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Track requested specialty follow-up." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => {
									setSelected(patients[0]?.id ?? null);
									setModal("referral");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " New referral"]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReferralTable, {
								data,
								nameOf,
								busy,
								onStatus: (id, patientId, status) => act({
									action: "referral_status",
									id,
									patientId,
									status
								})
							})] }),
							view === "audit" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Coordination history" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Append-only through this application. Timestamps are local." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								onClick: exportRecords,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), " Export records"]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Timestamp" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Actor" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Action & detail" })
							] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.events.map((event) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: formatStamp(event.createdAt) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
									className: "text-ink",
									children: nameOf(event.patientId)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: event.actor }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "block text-ink",
									children: event.action
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs",
									children: event.detail
								})] })
							] }, event.id)) })] })] }),
							view === "agents" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentPanel, {
								data,
								selected: selected || patients[0]?.id || "",
								setSelected,
								busy,
								onRun: () => act({
									action: "run",
									patientId: selected || patients[0]?.id || ""
								}, "Agent workflow completed"),
								onTest: async () => {
									setBusy(true);
									try {
										await testAiConnection();
										toast.success("AI connection verified");
									} catch (error) {
										toast.error(errMsg(error));
									} finally {
										setBusy(false);
									}
								}
							}),
							view === "accounts" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccessCodes, { patients }),
							view === "guide" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Guide, { onExport: exportRecords })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
							className: "mt-10 flex flex-col gap-2 border-t border-line pt-6 text-xs text-faint sm:flex-row sm:justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "size-3.5" }), "CareLoop AI · Closing the loop between visits"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Academic demonstration · Use fictional patient data only" })]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: menuOpen,
				onOpenChange: setMenuOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetContent, { children: sidebar })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!modal,
				onOpenChange: (open) => !open && setModal(""),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: modal === "patient" ? "max-w-3xl" : "",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: modal === "patient" ? current?.name : modal === "intake" ? "Add a discharge record" : modal === "referral" ? "Create a referral" : "Record clinician review" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: modal === "intake" ? "Enter a fictional case. CareLoop will generate the initial follow-up tasks." : modal === "patient" ? "Care plan, patient updates and coordination history." : "Changes are saved with an audit event." }),
						modal === "intake" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IntakeForm, {
							draft: intakeDraft,
							setDraft: setIntakeDraft,
							busy,
							onExtract: async (text) => {
								setBusy(true);
								try {
									const result = await extractIntake({ data: { text } });
									setIntakeDraft({
										name: result.draft.name,
										age: String(result.draft.age ?? ""),
										diagnosis: result.draft.diagnosis,
										medication: result.draft.medication,
										clinician: result.draft.clinician
									});
									toast.success("Draft ready. Verify each field before saving.");
								} catch (error) {
									toast.error(errMsg(error));
								} finally {
									setBusy(false);
								}
							},
							onSubmit: async (values) => {
								if (await act({
									action: "intake",
									...values,
									age: Number(values.age)
								})) setModal("");
							}
						}),
						modal === "patient" && current && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientDetail, {
							patient: current,
							data,
							busy,
							nameOf,
							onComplete: (task) => act({
								action: "task",
								patientId: task.patientId,
								id: task.id
							}),
							onRemind: () => act({
								action: "remind",
								patientId: current.id
							}),
							onReferral: () => setModal("referral"),
							onReview: () => {
								setNote("");
								setReviewRisk(current.risk === "Urgent" ? "Watch" : current.risk);
								setModal("review");
							},
							onMessage: async (body) => act({
								action: "message",
								patientId: current.id,
								body
							})
						}),
						modal === "review" && current && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mt-4 space-y-4",
							onSubmit: async (event) => {
								event.preventDefault();
								if (await act({
									action: "resolve",
									patientId: current.id,
									risk: reviewRisk,
									note
								})) {
									setModal("patient");
									setNote("");
								}
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Clinician-assigned status" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: reviewRisk,
										onValueChange: setReviewRisk,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
											"aria-label": "Reviewed status",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
											"Routine",
											"Watch",
											"Urgent"
										].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value,
											children: value
										}, value)) })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "review-note",
										children: "Review notes / reason for decision"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "review-note",
										value: note,
										onChange: (e) => setNote(e.target.value),
										required: true,
										maxLength: 1e3
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-faint",
									children: "Recording a non-urgent status closes open escalation tasks."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									disabled: busy,
									type: "submit",
									children: "Save clinician decision"
								})
							]
						}),
						modal === "referral" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mt-4 space-y-4",
							onSubmit: async (event) => {
								event.preventDefault();
								const form = Object.fromEntries(new FormData(event.currentTarget));
								if (await act({
									action: "referral",
									patientId: selected || patients[0]?.id || "",
									provider: String(form.provider),
									reason: String(form.reason),
									date: String(form.date)
								})) setModal("");
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Patient" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: selected || patients[0]?.id,
										onValueChange: setSelected,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: patients.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: p.id,
											children: p.name
										}, p.id)) })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "provider",
										children: "Provider / specialty"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "provider",
										name: "provider",
										required: true,
										maxLength: 150
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "reason",
										children: "Referral reason"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "reason",
										name: "reason",
										required: true,
										maxLength: 500
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "date",
										children: "Target appointment date"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "date",
										name: "date",
										type: "date",
										required: true
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									disabled: busy,
									type: "submit",
									children: "Create referral"
								})
							]
						})
					]
				})
			})
		]
	});
}
function PatientTable({ patients, query, setQuery, filter, setFilter, onOpen }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex flex-wrap gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex h-11 min-w-48 flex-1 items-center gap-2 rounded-md border border-line bg-surface px-3 text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					"aria-label": "Search patients",
					className: "w-full bg-transparent text-sm text-ink outline-none placeholder:text-faint",
					placeholder: "Search patients or conditions…",
					value: query,
					onChange: (e) => setQuery(e.target.value)
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: filter,
				onValueChange: setFilter,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
					className: "w-40",
					"aria-label": "Risk filter",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
					"All patients",
					"Routine",
					"Watch",
					"Urgent"
				].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value,
					children: value
				}, value)) })]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Care pathway" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Risk level" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Care team" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Next action" })
		] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: patients.map((patient) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "flex items-center gap-3 text-left",
				onClick: () => onOpen(patient.id),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid size-9 place-items-center rounded-full bg-primary-soft text-xs font-medium text-primary",
					children: initials(patient.name)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "block text-ink",
					children: patient.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
					patient.age,
					" years · ",
					patient.accessCode
				] })] })]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: patient.diagnosis }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RiskBadge, { value: patient.risk }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: patient.clinician }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "inline-flex items-center gap-1 text-sm font-medium text-primary",
				onClick: () => onOpen(patient.id),
				children: [patient.risk === "Urgent" ? "Review alert" : "View care plan", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "size-3.5" })]
			}) })
		] }, patient.id)) })] }),
		!patients.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-8 text-center text-sm text-muted",
			children: "No matching patients."
		})
	] });
}
function TaskList({ tasks, nameOf, busy, canComplete, onComplete }) {
	if (!tasks.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-6 text-sm text-muted",
		children: "No follow-up tasks here."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: tasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3 border-b border-line py-3.5 last:border-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": "Complete " + task.title,
				disabled: busy || task.status === "Completed" || task.agent === "Risk assessment" || !canComplete,
				onClick: () => onComplete(task),
				className: cn("grid size-5 shrink-0 place-items-center rounded-sm border", task.status === "Completed" ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface"),
				children: task.status === "Completed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3" }) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "block text-sm font-medium text-ink",
					children: task.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
					nameOf(task.patientId),
					" · ",
					task.agent
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "ml-auto text-right text-xs text-muted",
				children: [formatDay(task.due), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: task.status })]
			})
		]
	}, task.id)) });
}
function Overview({ data, urgent, pending, visible, query, setQuery, filter, setFilter, onOpen, nameOf, onSeeTasks }) {
	const stats = [
		[
			data.patients.length,
			"Active patients",
			"In the care loop",
			Users
		],
		[
			urgent.length,
			"Needs review",
			"Awaiting clinician action",
			Bell
		],
		[
			pending.length,
			"Open follow-ups",
			"Across all care plans",
			CalendarDays
		],
		[
			data.checkins.length,
			"Patient check-ins",
			"Updates received",
			HeartPulse
		]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4",
			children: stats.map(([n, label, sub, Icon], index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-sm text-muted",
						children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: cn("mt-2 block font-display text-3xl font-medium tabular-nums", index === 1 && Number(n) > 0 ? "text-urgent" : "text-ink"),
						children: n
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: sub })
				]
			}, label))
		}),
		urgent.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-5 flex flex-wrap items-center gap-4 rounded-lg border border-urgent/20 bg-urgent-soft p-4 text-urgent",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid size-10 place-items-center rounded-md bg-surface",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
						className: "text-sm",
						children: [
							urgent.length,
							" ",
							urgent.length === 1 ? "patient needs" : "patients need",
							" your attention"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs",
						children: "Urgent alerts bypass automated follow-up and remain open until clinician review."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "secondary",
					onClick: () => onOpen(urgent[0].id),
					children: ["Review alerts ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "size-4" })]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_16rem]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Patients in your care" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Prioritize the next right action." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "rounded-sm border border-line bg-canvas px-2 py-1 text-xs text-muted",
				children: [data.patients.length, " patients"]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientTable, {
				patients: visible,
				query,
				setQuery,
				filter,
				setFilter,
				onOpen
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "bg-primary-soft/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-medium tracking-[0.16em] text-primary uppercase",
						children: "The care loop"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-2 font-display text-2xl",
						children: "Connected by design."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "Four specialized modules. One coordinated journey."
					}),
					[
						[
							"01",
							"Scheduling",
							"Turns intake into follow-up tasks"
						],
						[
							"02",
							"Communication",
							"Delivers bounded app messages"
						],
						[
							"03",
							"Risk assessment",
							"Flags concerns for human review"
						],
						[
							"04",
							"Documentation",
							"Records every coordination action"
						]
					].map(([n, t, d]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex gap-3 border-b border-primary/15 pb-4 last:border-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid size-8 shrink-0 place-items-center rounded-sm border border-primary/20 bg-surface text-xs text-primary",
							children: n
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "block text-sm",
							children: t
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: d })] })]
					}, n)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-4 flex items-center gap-2 text-xs text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-3.5" }), " Clinician override at every stage"]
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-5 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Follow-up queue" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "text-sm font-medium text-primary",
				onClick: onSeeTasks,
				children: ["View all ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "inline size-3.5" })]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TaskList, {
				tasks: pending.slice(0, 4),
				nameOf,
				busy: true,
				canComplete: false,
				onComplete: () => {}
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Recent activity" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted",
				children: "Live care records"
			})] }), data.events.slice(0, 5).map((event) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 border-b border-line py-3 last:border-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-8 place-items-center rounded-md bg-primary-soft text-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "block text-sm font-medium",
							children: event.action
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
							nameOf(event.patientId ?? ""),
							" · ",
							event.actor
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
						className: "ml-auto whitespace-nowrap",
						children: new Date(event.createdAt).toLocaleTimeString("en-IN", {
							hour: "2-digit",
							minute: "2-digit"
						})
					})
				]
			}, event.id))] })]
		})
	] });
}
function PatientExperience({ data, patientId, onSelect, isClinician, busy, severity, setSeverity, adherence, setAdherence, redFlag, setRedFlag, note, setNote, chatText, setChatText, onCheckin, onChat, nameOf }) {
	const patient = data.patients.find((p) => p.id === patientId) ?? data.patients[0];
	if (!patient) return null;
	const tasks = data.tasks.filter((t) => t.patientId === patient.id && t.status === "Pending");
	const inbox = data.messages.filter((m) => m.patientId === patient.id).slice(0, 6);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "mb-5 flex flex-wrap items-center gap-3 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: isClinician ? "Preview patient" : "Your care record" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: patient.id,
				onValueChange: onSelect,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
					className: "w-56",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: data.patients.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: p.id,
					children: p.name
				}, p.id)) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted",
				children: isClinician ? "Clinician preview · patient access codes live under Access codes" : "Signed in as " + (data.profile?.name ?? "patient")
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-5 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-display text-2xl",
				children: ["Hello, ", patient.name.split(" ")[0]]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RiskBadge, { value: patient.risk })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-4 text-sm text-muted",
				children: "How have you been since your consultation?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-4",
				onSubmit: (event) => {
					event.preventDefault();
					onCheckin();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "severity",
							children: "Symptom severity (0 = none, 10 = most severe)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "severity",
							type: "number",
							min: 0,
							max: 10,
							value: severity,
							onChange: (e) => setSeverity(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Medication adherence" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: adherence,
							onValueChange: setAdherence,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								"aria-label": "Medication adherence",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
								"Taken",
								"Missed",
								"Not prescribed"
							].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value,
								children: value
							}, value)) })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Are you experiencing any of these symptoms?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: redFlag,
							onValueChange: setRedFlag,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								"aria-label": "Reported red flag",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
								"None",
								"Difficulty breathing",
								"Chest pain",
								"Fainting"
							].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value,
								children: value
							}, value)) })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "note",
							children: "Anything to share with your care team?"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "note",
							maxLength: 1500,
							value: note,
							onChange: (e) => setNote(e.target.value),
							placeholder: "Tell us how you are feeling…"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-faint",
						children: "Free-text notes are recorded for review; they are not automatically triaged."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						disabled: busy,
						type: "submit",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {}), " Submit check-in"]
					})
				]
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Ask your care coordinator" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 mb-4 text-sm text-muted",
						children: "Ask about your care plan, recorded prescriptions or referrals."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "space-y-3",
						onSubmit: (event) => {
							event.preventDefault();
							onChat();
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: chatText,
							onChange: (e) => setChatText(e.target.value),
							maxLength: 1500,
							required: true,
							placeholder: "What appointments are recorded for me?"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							type: "submit",
							children: busy ? "Coordinating…" : "Send message"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-xs text-faint",
						children: "Chat does not diagnose or change treatment. Use the check-in for symptoms."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Your care inbox" }), inbox.map((message) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 rounded-md bg-primary-soft/70 p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
						message.channel === "Patient" ? "You" : "CareLoop",
						" · ",
						formatDay(message.createdAt)
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm",
						children: message.body
					})]
				}, message.id))] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Upcoming steps" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TaskList, {
					tasks,
					nameOf,
					busy: true,
					canComplete: false,
					onComplete: () => {}
				})] })
			]
		})]
	})] });
}
function PatientDetail({ patient, data, busy, nameOf, onComplete, onRemind, onReferral, onReview, onMessage }) {
	const tasks = data.tasks.filter((t) => t.patientId === patient.id);
	const checkins = data.checkins.filter((c) => c.patientId === patient.id);
	const messages = data.messages.filter((m) => m.patientId === patient.id);
	const pending = tasks.filter((t) => t.status === "Pending").length;
	const referrals = data.referrals.filter((r) => r.patientId === patient.id).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex flex-wrap items-center gap-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RiskBadge, { value: patient.risk }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [patient.age, " years"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: patient.clinician })
				]
			}),
			patient.risk !== "Routine" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-urgent/20 bg-urgent-soft p-3 text-sm text-urgent",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: patient.reason }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					size: "sm",
					onClick: onReview,
					children: "Clinician review"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "plan",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "plan",
							children: "Care plan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "updates",
							children: "Check-ins"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "inbox",
							children: "Inbox"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "summary",
							children: "Summary"
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "plan",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-md bg-canvas p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Care pathway" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "mt-1 mb-3 block",
										children: patient.diagnosis
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Prescribed instructions" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm",
										children: patient.medication
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TaskList, {
								tasks,
								nameOf,
								busy,
								canComplete: true,
								onComplete
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "secondary",
										disabled: busy,
										onClick: onRemind,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {}), " Send app reminder"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "secondary",
										onClick: onReferral,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Add referral"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "secondary",
										onClick: onReview,
										children: "Record review"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "updates",
						children: [checkins.map((checkin) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 rounded-md bg-canvas p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatDay(checkin.createdAt) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RiskBadge, { value: checkin.risk })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm",
									children: [
										"Severity: ",
										checkin.severity,
										"/10 · Medication: ",
										checkin.adherence
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm",
									children: ["Reported red flag: ", checkin.redFlag]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm",
									children: checkin.note || "No additional note."
								})
							]
						}, checkin.id)), !checkins.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Awaiting first patient check-in."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "inbox",
						children: [messages.map((message) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 rounded-md bg-primary-soft/70 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								formatDay(message.createdAt),
								" · ",
								message.channel
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm",
								children: message.body
							})]
						}, message.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mt-4 space-y-3",
							onSubmit: async (event) => {
								event.preventDefault();
								const form = event.currentTarget;
								if (await onMessage(String(new FormData(form).get("body") ?? ""))) form.reset();
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "msg",
									children: "Message to patient"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									id: "msg",
									name: "body",
									required: true,
									maxLength: 1500
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									disabled: busy,
									type: "submit",
									children: "Send to app inbox"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "summary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-md bg-canvas p-4 text-sm leading-relaxed",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-lg",
									children: "Coordination summary"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2",
									children: [
										patient.name,
										", age ",
										patient.age,
										", is enrolled for ",
										patient.diagnosis.toLowerCase(),
										" ",
										"under ",
										patient.clinician,
										"."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2",
									children: [
										"Current status: ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: patient.risk }),
										". ",
										patient.reason,
										"."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2",
									children: [
										checkins.length,
										" check-ins recorded; ",
										pending,
										" follow-up tasks open; ",
										referrals,
										" ",
										"referrals tracked."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
									className: "mt-3 block",
									children: "Generated from saved records. This is a coordination summary, not a clinical assessment."
								})
							]
						})
					})
				]
			})
		]
	});
}
function IntakeForm({ draft, setDraft, busy, onExtract, onSubmit }) {
	const [source, setSource] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-md bg-canvas p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-medium",
					children: "Extract a discharge draft"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 mb-3 text-xs text-faint",
					children: "Optional: paste fictional discharge text. AI extracts a draft; you must verify every field."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					value: source,
					onChange: (e) => setSource(e.target.value),
					maxLength: 6e3,
					placeholder: "Patient name, age, care pathway, prescribed instructions and clinician…"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-3",
					type: "button",
					variant: "secondary",
					disabled: busy || !source.trim(),
					onClick: () => onExtract(source),
					children: busy ? "Extracting…" : "Extract with AI"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "space-y-4",
			onSubmit: async (event) => {
				event.preventDefault();
				await onSubmit(draft);
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-[2fr_1fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "pname",
							children: "Patient name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "pname",
							required: true,
							maxLength: 100,
							value: draft.name,
							onChange: (e) => setDraft({
								...draft,
								name: e.target.value
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "age",
							children: "Age"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "age",
							type: "number",
							min: 1,
							max: 120,
							required: true,
							value: draft.age,
							onChange: (e) => setDraft({
								...draft,
								age: e.target.value
							})
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "dx",
						children: "Diagnosis / care pathway"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "dx",
						required: true,
						maxLength: 300,
						value: draft.diagnosis,
						onChange: (e) => setDraft({
							...draft,
							diagnosis: e.target.value
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "med",
						children: "Medication instructions from clinician"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "med",
						required: true,
						maxLength: 600,
						value: draft.medication,
						onChange: (e) => setDraft({
							...draft,
							medication: e.target.value
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "clin",
						children: "Responsible clinician"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "clin",
						required: true,
						maxLength: 100,
						value: draft.clinician,
						onChange: (e) => setDraft({
							...draft,
							clinician: e.target.value
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-faint",
					children: "Verify all fields, including AI-extracted text, before creating the plan."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy,
					type: "submit",
					children: "Confirm and create care plan"
				})
			]
		})]
	});
}
function ReferralTable({ data, nameOf, busy, onStatus }) {
	if (!data.referrals.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "No referrals yet."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Patient / provider" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Reason" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Appointment" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" })
	] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.referrals.map((referral) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
			className: "block text-ink",
			children: nameOf(referral.patientId)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: referral.provider })] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: referral.reason }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: formatDay(referral.date) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
			value: referral.status,
			onValueChange: (value) => {
				if (!busy) onStatus(referral.id, referral.patientId, value);
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
				className: "h-9 w-36",
				"aria-label": "Referral status",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
				"Requested",
				"Scheduled",
				"Completed",
				"Cancelled"
			].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
				value,
				children: value
			}, value)) })]
		}) })
	] }, referral.id)) })] });
}
function AgentPanel({ data, selected, setSelected, busy, onRun, onTest }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Coordination agents" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Actual execution traces, tool actions and model usage." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-sm border border-line bg-canvas px-2 py-1 text-xs",
				children: data.model.label
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					[
						"01",
						"Risk assessment",
						"Structured safety rules"
					],
					[
						"02",
						"Scheduling",
						"Task reconciliation"
					],
					[
						"03",
						"Communication",
						"Bounded tool selection"
					],
					[
						"04",
						"Documentation",
						"Saved-record summaries"
					]
				].map(([n, t, d]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md bg-primary-soft/70 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: n }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "mt-1 block text-sm",
							children: t
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-xs text-muted",
							children: d
						})
					]
				}, n))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: selected,
						onValueChange: setSelected,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-56",
							"aria-label": "Workflow patient",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select patient" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: data.patients.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: p.id,
							children: p.name
						}, p.id)) })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: busy || !selected,
						onClick: onRun,
						children: busy ? "Running…" : "Run coordination"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						disabled: busy || !data.model.configured,
						onClick: onTest,
						children: "Test AI connection"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-faint",
				children: "Intake and check-ins automatically trigger the graph. Patient chat uses a language model to select an allowed coordination tool when AI is connected. Urgent cases bypass AI."
			}),
			!data.model.configured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 rounded-md bg-watch-soft p-3 text-sm text-watch",
				children: "AI is not connected. Workflows currently run in rules-only mode."
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Agent runs" }),
			!data.agentRuns.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Submit a check-in or run coordination to see the first trace."
			}),
			data.agentRuns.map((run) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "mt-3 rounded-md border border-line p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
					className: "flex cursor-pointer flex-wrap items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mr-auto",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "block text-sm",
								children: data.patients.find((p) => p.id === run.patientId)?.name ?? "Patient"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								run.trigger,
								" · ",
								formatStamp(run.createdAt)
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-sm border border-line px-2 py-0.5 text-xs",
							children: run.status
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: run.mode
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3",
					children: [run.trace.map((trace, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-line py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-sm",
								children: trace.agent
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-muted",
								children: [
									trace.status,
									" · ",
									trace.ms,
									" ms"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm",
							children: trace.detail
						})]
					}, index)), run.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-md bg-canvas p-3 text-sm",
						children: run.summary
					}) : null]
				})]
			}, run.id))
		] })]
	});
}
function AccessCodes({ patients }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-5 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Invite a patient" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Patients create their own login, then enter the access code from their care record. That keeps credentials with Better Auth instead of shared passwords."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "mt-4 list-decimal space-y-2 pl-5 text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Ask the patient to create an account and choose Patient." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Share the six-character code on their record." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "They will only see that one care plan, check-in and inbox." })
				]
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Workspace access codes" }), patients.map((patient) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 rounded-md bg-canvas p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "block",
					children: patient.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-sm tracking-[0.2em]",
					children: patient.accessCode
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: patient.linkedUserId ? "Linked to a patient account" : "Waiting to be claimed" })
			]
		}, patient.id))] })]
	});
}
function Guide({ onExport }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-5 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "space-y-4 text-sm leading-relaxed",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Demonstrate the complete care loop" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "list-decimal space-y-2 pl-5 text-muted",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Open a patient and inspect the generated care plan." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Switch to Patient experience and choose that patient." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Submit a check-in with severity 5 to demonstrate Watch." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Submit a reported red flag to demonstrate Urgent." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Return to the clinician workspace and review the alert." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Record a clinician decision. Complete a follow-up task and update a referral." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Open the audit trail to inspect and export the full sequence." })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-lg",
					children: "Academic project"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Vishal Agrahari · Rehan Arvi · Krishna Prajapati" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Smt. Indira Gandhi College of Engineering",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
					"Internal guide: Prof. Shagufta Khanum"
				] })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "space-y-4 text-sm leading-relaxed text-muted",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Implementation boundaries" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
					className: "text-ink",
					children: "Working:"
				}), " persistent intake, follow-up tasks, app inbox, structured check-ins, deterministic risk rules, clinician review, referrals and event logging."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
					className: "text-ink",
					children: "Demonstration policy v1:"
				}), " a reported red flag or severity 8–10 produces Urgent; severity 4–7 or a missed dose produces Watch; other structured responses produce Routine. Existing Urgent status stays open until clinician review."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
					className: "text-ink",
					children: "Not clinically validated:"
				}), " these rules are not NEWS2, diagnosis or treatment guidance. Use fictional data only."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "secondary",
					onClick: onExport,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), " Export project records"]
				})
			]
		})]
	});
}
function Home() {
	const { user, isPending } = useCurrentUserState();
	const [workspace, setWorkspace] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const refresh = (0, import_react.useCallback)(async () => {
		const data = await getWorkspace();
		setWorkspace(data);
		return data;
	}, []);
	(0, import_react.useEffect)(() => {
		if (isPending || !user) return;
		setLoading(true);
		refresh().catch((err) => setError(err instanceof Error ? err.message : "Could not load workspace.")).finally(() => setLoading(false));
	}, [
		isPending,
		user,
		refresh
	]);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppSkeleton, {});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landing, {});
	if (loading && !workspace) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppSkeleton, {});
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen place-items-center bg-canvas px-6 text-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl",
				children: "Workspace unavailable"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-4",
				onClick: () => {
					setError("");
					refresh();
				},
				children: "Retry"
			})
		] })
	});
	if (!workspace || !workspace.profile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Onboarding, {
		defaultName: user.displayName ?? "CareLoop user",
		onReady: setWorkspace
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Workspace, {
		data: workspace,
		refresh: async () => {
			await refresh();
		}
	});
}
function AppSkeleton() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-canvas p-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "hidden h-[90vh] w-60 rounded-lg md:block" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-16 w-full rounded-lg" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-64" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28 rounded-lg" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28 rounded-lg" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28 rounded-lg" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28 rounded-lg" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-80 rounded-lg" })
				]
			})]
		})
	});
}
function Landing() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-canvas",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mx-auto flex max-w-6xl items-center justify-between px-4 py-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						children: "Sign in"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/signup",
						children: "Create account"
					})
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-medium tracking-[0.18em] text-primary uppercase",
					children: "Post-consultation care"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-display text-5xl leading-[1.1] font-medium tracking-tight text-balance",
					children: "Close the loop between visits."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-md text-muted",
					children: "CareLoop AI helps clinicians coordinate follow-up: check-ins, tasks, referrals and four bounded agents — with every critical decision staying human."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "lg",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/signup",
							children: ["Start the demo ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "lg",
						variant: "secondary",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							children: "Sign in"
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 flex items-center gap-2 text-xs text-faint",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-3.5" }), "Academic demonstration · fictional data only"]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl bg-forest p-8 text-forest-fg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-sm text-forest-muted",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "size-4" }), " Sample roster"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-6 space-y-4",
					children: [
						[
							"Ananya Shah",
							"Routine",
							"Post-consultation recovery"
						],
						[
							"Rajesh Mehta",
							"Watch",
							"Missed morning dose"
						],
						[
							"Fatima Khan",
							"Urgent",
							"Difficulty breathing"
						],
						[
							"Vikram Nair",
							"Routine",
							"Physiotherapy referral"
						]
					].map(([name, risk, detail]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-3 border-b border-white/10 pb-4 last:border-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "block",
							children: name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-forest-muted",
							children: detail
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `rounded-sm px-2 py-0.5 text-xs ${risk === "Urgent" ? "bg-urgent-soft text-urgent" : risk === "Watch" ? "bg-watch-soft text-watch" : "bg-primary-soft text-primary"}`,
							children: risk
						})]
					}, name))
				})]
			})]
		})]
	});
}
//#endregion
export { Home as component };
