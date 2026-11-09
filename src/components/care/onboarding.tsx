import { useState, type FormEvent } from "react";
import { Stethoscope, UserRound } from "lucide-react";
import { toast } from "sonner";
import { createProfile } from "@/lib/care/server";
import type { Role, WorkspaceData } from "@/lib/care/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandMark } from "./brand";

export function Onboarding({
  defaultName,
  onReady,
}: {
  defaultName: string;
  onReady: (data: WorkspaceData) => void;
}) {
  const [role, setRole] = useState<Role>("clinician");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const data = await createProfile({
        data: {
          name: String(form.get("name") ?? defaultName),
          role,
          accessCode: String(form.get("accessCode") ?? "") || undefined,
        },
      });
      onReady(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not finish setup.");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-lg rounded-xl border border-line bg-surface p-8"
      >
        <BrandMark />
        <h1 className="mt-8 font-display text-3xl font-medium tracking-tight">
          How will you use CareLoop?
        </h1>
        <p className="mt-2 text-sm text-muted">
          Clinicians get a full coordination workspace with four sample patients.
          Patients see only their linked care record.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {(
            [
              {
                id: "clinician" as const,
                title: "Clinician",
                copy: "Manage the roster, reviews, referrals and agents.",
                icon: Stethoscope,
              },
              {
                id: "patient" as const,
                title: "Patient",
                copy: "Check in, message the coordinator, track next steps.",
                icon: UserRound,
              },
            ] as const
          ).map((option) => {
            const Icon = option.icon;
            const active = role === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setRole(option.id)}
                className={`rounded-lg border p-4 text-left transition-colors ${
                  active
                    ? "border-primary bg-primary-soft"
                    : "border-line bg-surface hover:bg-canvas"
                }`}
              >
                <Icon className="size-5 text-primary" />
                <strong className="mt-3 block text-sm">{option.title}</strong>
                <span className="mt-1 block text-xs text-muted">{option.copy}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="setup-name">Display name</Label>
            <Input
              id="setup-name"
              name="name"
              defaultValue={defaultName}
              required
              maxLength={100}
            />
          </div>
          {role === "patient" ? (
            <div className="space-y-1.5">
              <Label htmlFor="access-code">Clinician access code (optional)</Label>
              <Input
                id="access-code"
                name="accessCode"
                maxLength={12}
                placeholder="e.g. 7K2M9Q"
                className="uppercase"
              />
              <p className="text-xs text-faint">
                Leave blank to open a personal demo record. Use a code from a
                clinician to join their roster.
              </p>
            </div>
          ) : (
            <p className="text-xs text-faint">
              Sample patients Ananya, Rajesh, Fatima and Vikram will be loaded so
              you can demonstrate the full care loop immediately.
            </p>
          )}
        </div>

        <Button className="mt-6 w-full" disabled={busy} type="submit">
          {busy ? "Preparing workspace…" : "Enter CareLoop"}
        </Button>
      </form>
    </main>
  );
}
