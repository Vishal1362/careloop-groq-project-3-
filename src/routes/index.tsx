import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, HeartPulse, ShieldCheck } from "lucide-react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getWorkspace } from "@/lib/care/server";
import type { WorkspaceData } from "@/lib/care/types";
import { Onboarding } from "@/components/care/onboarding";
import { Workspace } from "@/components/care/workspace";
import { BrandMark } from "@/components/care/brand";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const { sessionUser } = Route.useRouteContext();
  const { user, isPending } = useCurrentUserState();
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const data = await getWorkspace();
    setWorkspace(data);
    return data;
  }, []);

  const signedIn = Boolean(user || sessionUser);

  useEffect(() => {
    if (!user && !sessionUser) return;
    if (isPending && !sessionUser) return;
    refresh().catch((err) =>
      setError(err instanceof Error ? err.message : "Could not load workspace."),
    );
  }, [isPending, user, sessionUser, refresh]);

  if (!signedIn) return <Landing />;

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas px-6 text-center">
        <div>
          <h1 className="font-display text-2xl">Workspace unavailable</h1>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <Button className="mt-4" onClick={() => { setError(""); void refresh(); }}>
            Retry
          </Button>
        </div>
      </main>
    );
  }

  if (!workspace) return <AppSkeleton />;

  if (!workspace.profile) {
    return (
      <Onboarding
        defaultName={user?.displayName ?? "CareLoop user"}
        onReady={setWorkspace}
      />
    );
  }
  return <Workspace data={workspace} refresh={async () => { await refresh(); }} />;
}

function AppSkeleton() {
  return (
    <div className="min-h-screen bg-canvas p-6">
      <p className="mb-4 text-sm text-muted">Loading your care workspace…</p>
      <div className="flex gap-4">
        <Skeleton className="hidden h-[90vh] w-60 rounded-lg md:block" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Skeleton className="h-28 rounded-lg" />
            <Skeleton className="h-28 rounded-lg" />
            <Skeleton className="h-28 rounded-lg" />
            <Skeleton className="h-28 rounded-lg" />
          </div>
          <Skeleton className="h-80 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

function Landing() {
  return (
    <main className="min-h-screen bg-canvas">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <BrandMark />
        <div className="flex gap-2">
          <Button variant="ghost" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link to="/signup">Create account</Link>
          </Button>
        </div>
      </header>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
        <div>
          <p className="text-[11px] font-medium tracking-[0.18em] text-primary uppercase">
            Post-consultation care
          </p>
          <h1 className="mt-3 font-display text-5xl leading-[1.1] font-medium tracking-tight text-balance">
            Close the loop between visits.
          </h1>
          <p className="mt-4 max-w-md text-muted">
            CareLoop AI helps clinicians coordinate follow-up: check-ins, tasks,
            referrals and four bounded agents — with every critical decision
            staying human.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link to="/signup">
                Start the demo <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <Link to="/login">Sign in</Link>
            </Button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-faint">
            <ShieldCheck className="size-3.5" />
            Academic demonstration · fictional data only
          </p>
        </div>
        <div className="rounded-xl bg-forest p-8 text-forest-fg">
          <div className="flex items-center gap-2 text-sm text-forest-muted">
            <HeartPulse className="size-4" /> Sample roster
          </div>
          <ul className="mt-6 space-y-4">
            {[
              ["Ananya Shah", "Routine", "Post-consultation recovery"],
              ["Rajesh Mehta", "Watch", "Missed morning dose"],
              ["Fatima Khan", "Urgent", "Difficulty breathing"],
              ["Vikram Nair", "Routine", "Physiotherapy referral"],
            ].map(([name, risk, detail]) => (
              <li key={name} className="flex items-center justify-between gap-3 border-b border-white/10 pb-4 last:border-0">
                <div>
                  <strong className="block">{name}</strong>
                  <span className="text-sm text-forest-muted">{detail}</span>
                </div>
                <span
                  className={`rounded-sm px-2 py-0.5 text-xs ${
                    risk === "Urgent"
                      ? "bg-urgent-soft text-urgent"
                      : risk === "Watch"
                        ? "bg-watch-soft text-watch"
                        : "bg-primary-soft text-primary"
                  }`}
                >
                  {risk}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
