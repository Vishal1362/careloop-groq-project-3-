import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { HeartPulse, ShieldCheck } from "lucide-react";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandMark } from "./brand";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.35 11.1h-9.18v2.96h5.27c-.23 1.5-1.78 4.4-5.27 4.4-3.17 0-5.76-2.62-5.76-5.86s2.59-5.86 5.76-5.86c1.8 0 3.01.77 3.7 1.43l2.52-2.43C16.89 4.3 14.7 3.4 12.17 3.4 7.31 3.4 3.4 7.33 3.4 12.2c0 4.87 3.91 8.8 8.77 8.8 5.06 0 8.4-3.55 8.4-8.55 0-.57-.06-1-.14-1.35Z"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M14.7 10.3 21.2 3h-1.9l-5.4 6.1L9.4 3H3.5l6.9 10  -7 8h1.9l5.8-6.6L14.7 21h5.9L14.7 10.3Zm-2 2.3-.7-1-5.4-7.6h2.3l4.4 6.2.7 1 5.7 8h-2.3l-4.7-6.6Z"
      />
    </svg>
  );
}

export function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isSignup = mode === "signup";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "CareLoop user");
    try {
      if (!authEnabled) throw new Error("Sign-in is disabled.");
      if (isSignup) {
        const { error: err } = await authClient.signUp.email({
          email,
          password,
          name,
          callbackURL: "/",
        });
        if (err) throw new Error(err.message ?? "Could not create account.");
      } else {
        const { error: err } = await authClient.signIn.email({
          email,
          password,
          callbackURL: "/",
        });
        if (err) throw new Error(err.message ?? "Incorrect email or password.");
      }
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-canvas px-4 py-8 md:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl overflow-hidden rounded-xl border border-line bg-surface md:grid-cols-2">
        <section className="relative hidden flex-col justify-between bg-forest p-10 text-forest-fg md:flex">
          <BrandMark inverted />
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-forest-muted uppercase">
              Connected care. Accountable action.
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight font-medium text-balance">
              Every follow-up.
              <br />
              The right next step.
            </h1>
            <p className="mt-4 max-w-sm text-forest-muted">
              A clinician-led workspace that keeps patients, check-ins, referrals
              and four coordination agents in one loop.
            </p>
            <ol className="mt-10 grid grid-cols-2 gap-4 text-sm">
              {[
                ["01", "Risk assessment", "Structured safety rules"],
                ["02", "Scheduling", "Tasks without duplicates"],
                ["03", "Communication", "Bounded inbox replies"],
                ["04", "Documentation", "Factual summaries"],
              ].map(([n, t, d]) => (
                <li key={n} className="rounded-md border border-white/10 bg-white/5 p-4">
                  <span className="text-xs text-forest-muted">{n}</span>
                  <strong className="mt-1 block font-medium">{t}</strong>
                  <span className="mt-1 block text-xs text-forest-muted">{d}</span>
                </li>
              ))}
            </ol>
          </div>
          <p className="flex items-center gap-2 text-sm text-forest-muted">
            <ShieldCheck className="size-4" />
            Clinical decisions stay with the care team.
          </p>
        </section>

        <section className="flex flex-col justify-center px-6 py-10 sm:px-12">
          <div className="mb-8 md:hidden">
            <BrandMark />
          </div>
          <div className="mb-6 grid size-12 place-items-center rounded-md bg-primary-soft text-primary">
            <HeartPulse className="size-5" />
          </div>
          <h2 className="font-display text-3xl font-medium tracking-tight">
            {isSignup ? "Create your workspace" : "Welcome back"}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {isSignup
              ? "Sign up with email or continue with Google or X. You will choose clinician or patient next."
              : "Sign in with your CareLoop email, or continue with Google or X."}
          </p>

          {error ? (
            <div className="mt-5 rounded-md border border-urgent/20 bg-urgent-soft px-3 py-2 text-sm text-urgent" role="alert">
              {error}
            </div>
          ) : null}

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            {isSignup ? (
              <div className="space-y-1.5">
                <Label htmlFor="name">Your name</Label>
                <Input id="name" name="name" required maxLength={100} autoComplete="name" />
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="username"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete={isSignup ? "new-password" : "current-password"}
              />
            </div>
            <Button className="w-full" disabled={busy || !authEnabled} type="submit">
              {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-faint">
            <span className="h-px flex-1 bg-line" />
            or continue with
            <span className="h-px flex-1 bg-line" />
          </div>

          {authEnabled ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {GROK_PROVIDERS.map((provider) => (
                <Button
                  key={provider.providerId}
                  type="button"
                  variant="secondary"
                  onClick={() => signIn(provider.providerId, { callbackURL: "/" })}
                >
                  {provider.label === "Google" ? <GoogleIcon /> : <XIcon />}
                  {provider.label}
                </Button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">Sign-in is disabled.</p>
          )}

          <p className="mt-8 text-sm text-muted">
            {isSignup ? (
              <>
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-primary hover:underline">
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New here?{" "}
                <Link to="/signup" className="font-medium text-primary hover:underline">
                  Create an account
                </Link>
              </>
            )}
          </p>
          <p className="mt-4 text-xs text-faint">
            Academic demonstration · fictional patient data only. Your role
            decides which records you can see.
          </p>
        </section>
      </div>
    </main>
  );
}
