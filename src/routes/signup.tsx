import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { AuthScreen } from "@/components/care/auth-screen";

export const Route = createFileRoute("/signup")({ component: Signup });

function Signup() {
  const { sessionUser } = Route.useRouteContext();
  const { user } = useCurrentUserState();
  if (user || sessionUser) return <Navigate to="/" />;
  return <AuthScreen mode="signup" />;
}