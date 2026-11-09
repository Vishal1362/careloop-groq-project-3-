import { b as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { a as Skeleton, d as useCurrentUserState } from "./skeleton-nDBLm5-T.mjs";
import { t as AuthScreen } from "./auth-screen-8N3wuI14.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/signup-Da4VmNmr.js
var import_jsx_runtime = require_jsx_runtime();
function Signup() {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-screen w-full" });
	if (user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthScreen, { mode: "signup" });
}
//#endregion
export { Signup as component };
