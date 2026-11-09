import { useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ClipboardList,
  Download,
  FileText,
  HeartPulse,
  Menu,
  Network,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { UserButton } from "@/lib/auth/gates";
import { careAction, extractIntake } from "@/lib/care/server";
import { NAV_ITEMS, type NavId, type Patient, type Task, type WorkspaceData } from "@/lib/care/types";
import { cn, formatDay, formatStamp, initials } from "@/lib/utils";
import { RiskBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { BrandMark } from "./brand";

const ICONS: Record<NavId, typeof Activity> = {
  overview: Activity,
  patients: Users,
  tasks: ClipboardList,
  referrals: Network,
  audit: ShieldCheck,
  agents: Network,
  accounts: Users,
  guide: FileText,
};

type Mode = "clinician" | "patient";
type Modal = "" | "intake" | "patient" | "review" | "referral";

function errMsg(error: unknown) {
  return error instanceof Error ? error.message : "Could not complete the request.";
}

export function Workspace({
  data,
  refresh,
}: {
  data: WorkspaceData;
  refresh: () => Promise<void>;
}) {
  const profile = data.profile!;
  const isClinician = profile.role === "clinician";
  const [view, setView] = useState<NavId>("overview");
  const [mode, setMode] = useState<Mode>(isClinician ? "clinician" : "patient");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All patients");
  const [selected, setSelected] = useState<string | null>(
    profile.linkedPatientId ?? data.patients[0]?.id ?? null,
  );
  const [modal, setModal] = useState<Modal>("");
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [severity, setSeverity] = useState("2");
  const [adherence, setAdherence] = useState("Taken");
  const [redFlag, setRedFlag] = useState("None");
  const [note, setNote] = useState("");
  const [reviewRisk, setReviewRisk] = useState("Watch");
  const [intakeDraft, setIntakeDraft] = useState({
    name: "",
    age: "",
    diagnosis: "",
    medication: "",
    clinician: "",
  });
  const [chatText, setChatText] = useState("");

  const patients = data.patients;
  const urgent = patients.filter((p) => p.risk === "Urgent");
  const pending = data.tasks.filter((t) => t.status === "Pending");
  const patientId =
    mode === "patient" ? selected || patients[0]?.id || "" : selected || "";
  const current = patients.find((p) => p.id === (mode === "patient" ? patientId : selected));

  const visible = patients.filter(
    (p) =>
      (filter === "All patients" || p.risk === filter) &&
      (p.name + " " + p.diagnosis).toLowerCase().includes(query.toLowerCase()),
  );

  const nameOf = (id: string | null) =>
    patients.find((p) => p.id === id)?.name ?? "Care workspace";

  async function act(
    payload: Parameters<typeof careAction>[0]["data"],
    success?: string,
  ) {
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

  function openPatient(id: string) {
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

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const Icon = ICONS[item.id];
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setView(item.id);
              setMode("clinician");
              setMenuOpen(false);
            }}
            className={cn(
              "flex h-11 items-center gap-3 rounded-md px-3 text-sm",
              view === item.id && mode === "clinician"
                ? "bg-primary-soft font-medium text-primary"
                : "text-muted hover:bg-canvas hover:text-ink",
            )}
          >
            <Icon className="size-[18px]" />
            {item.label}
            {item.id === "overview" && urgent.length > 0 ? (
              <span className="ml-auto rounded-sm bg-urgent px-1.5 text-xs text-primary-fg tabular-nums">
                {urgent.length}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );

  const sidebar = (
    <div className="flex h-full flex-col">
      <BrandMark />
      <p className="mt-8 mb-3 px-3 text-[11px] font-medium tracking-[0.16em] text-faint uppercase">
        Care coordination
      </p>
      {isClinician ? nav : <p className="px-3 text-sm text-muted">Patient workspace</p>}
      <div className="mt-auto pt-8">
        <div className="flex items-center gap-2 text-sm font-medium">
          <ShieldCheck className="size-4 text-primary" />
          Human-led care
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Every critical decision stays with the clinician.
        </p>
        <div className="mt-5 border-t border-line pt-4">
          <UserButton />
        </div>
      </div>
    </div>
  );

  const heading =
    mode === "patient"
      ? "Your care, connected."
      : NAV_ITEMS.find((n) => n.id === view)?.label ?? "Care overview";

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-line bg-surface p-6 md:flex">
        {sidebar}
      </aside>

      <div className="md:ml-60">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface px-4 md:h-[4.5rem] md:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu />
            </Button>
            <span className="hidden text-sm text-muted sm:inline">
              Workspace <span className="px-2 text-faint">/</span>
              {mode === "patient" ? "Patient experience" : heading}
            </span>
            <span className="font-display text-lg md:hidden">CareLoop</span>
          </div>
          <div className="flex items-center gap-2">
            {isClinician ? (
              <Select
                value={mode === "patient" ? "Patient experience" : "Clinician workspace"}
                onValueChange={(value) => {
                  setMode(value === "Patient experience" ? "patient" : "clinician");
                  setModal("");
                  if (value === "Patient experience" && !selected) {
                    setSelected(patients[0]?.id ?? null);
                  }
                }}
              >
                <SelectTrigger className="h-9 w-[10.5rem] text-xs md:w-48" aria-label="Workspace mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Clinician workspace">Clinician workspace</SelectItem>
                  <SelectItem value="Patient experience">Patient experience</SelectItem>
                </SelectContent>
              </Select>
            ) : null}
            <div className="md:hidden">
              <UserButton />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-6 md:px-8 md:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium tracking-[0.16em] text-faint uppercase">
                Post-consultation care
              </p>
              <h1 className="mt-1 font-display text-3xl font-medium tracking-tight">{heading}</h1>
              <p className="mt-1 max-w-xl text-sm text-muted">
                {mode === "patient"
                  ? "Share an update and keep track of your follow-up plan."
                  : view === "overview"
                    ? "A clear view of your patients. A next step for every care journey."
                    : "Keep every step of follow-up connected to the care team."}
              </p>
            </div>
            {mode === "clinician" && view !== "guide" && view !== "agents" && view !== "accounts" ? (
              <Button onClick={() => setModal("intake")}>
                <Plus /> Add patient
              </Button>
            ) : null}
          </div>

          {!patients.length ? (
            <Card className="flex flex-col items-center py-16 text-center">
              <HeartPulse className="size-10 text-primary" />
              <h2 className="mt-4 font-display text-2xl">Your care workspace is ready</h2>
              <p className="mt-2 max-w-md text-sm text-muted">
                Load four fictional patients to demonstrate the complete care
                workflow, or add your own fictional case.
              </p>
              <Button
                className="mt-6"
                disabled={busy}
                onClick={() => act({ action: "seed" }, "Fictional care records loaded")}
              >
                Load sample care records
              </Button>
            </Card>
          ) : mode === "patient" ? (
            <PatientExperience
              data={data}
              patientId={patientId}
              onSelect={setSelected}
              isClinician={isClinician}
              busy={busy}
              severity={severity}
              setSeverity={setSeverity}
              adherence={adherence}
              setAdherence={setAdherence}
              redFlag={redFlag}
              setRedFlag={setRedFlag}
              note={note}
              setNote={setNote}
              chatText={chatText}
              setChatText={setChatText}
              onCheckin={async () => {
                const p = patients.find((x) => x.id === patientId);
                if (!p) return;
                if (
                  await act({
                    action: "checkin",
                    patientId: p.id,
                    severity: Number(severity),
                    adherence: adherence as "Taken" | "Missed" | "Not prescribed",
                    redFlag: redFlag as "None" | "Difficulty breathing" | "Chest pain" | "Fainting",
                    note,
                  })
                ) {
                  setNote("");
                }
              }}
              onChat={async () => {
                const p = patients.find((x) => x.id === patientId);
                if (!p) return;
                if (await act({ action: "chat", patientId: p.id, text: chatText }, "Reply saved to your care inbox")) {
                  setChatText("");
                }
              }}
              nameOf={nameOf}
            />
          ) : (
            <>
              {view === "overview" && (
                <Overview
                  data={data}
                  urgent={urgent}
                  pending={pending}
                  visible={visible}
                  query={query}
                  setQuery={setQuery}
                  filter={filter}
                  setFilter={setFilter}
                  onOpen={openPatient}
                  nameOf={nameOf}
                  onSeeTasks={() => setView("tasks")}
                />
              )}
              {view === "patients" && (
                <Card>
                  <PatientTable
                    patients={visible}
                    query={query}
                    setQuery={setQuery}
                    filter={filter}
                    setFilter={setFilter}
                    onOpen={openPatient}
                  />
                </Card>
              )}
              {view === "tasks" && (
                <Card>
                  <Tabs defaultValue="Pending">
                    <TabsList>
                      <TabsTrigger value="Pending">Open ({pending.length})</TabsTrigger>
                      <TabsTrigger value="Completed">Completed</TabsTrigger>
                    </TabsList>
                    {(["Pending", "Completed"] as const).map((status) => (
                      <TabsContent value={status} key={status}>
                        <TaskList
                          tasks={data.tasks.filter((t) => t.status === status)}
                          nameOf={nameOf}
                          busy={busy}
                          canComplete={isClinician && mode === "clinician"}
                          onComplete={(task) =>
                            act({ action: "task", patientId: task.patientId, id: task.id })
                          }
                        />
                      </TabsContent>
                    ))}
                  </Tabs>
                </Card>
              )}
              {view === "referrals" && (
                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle>Cross-provider referrals</CardTitle>
                      <CardDescription>Track requested specialty follow-up.</CardDescription>
                    </div>
                    <Button
                      onClick={() => {
                        setSelected(patients[0]?.id ?? null);
                        setModal("referral");
                      }}
                    >
                      <Plus /> New referral
                    </Button>
                  </CardHeader>
                  <ReferralTable
                    data={data}
                    nameOf={nameOf}
                    busy={busy}
                    onStatus={(id, patientId, status) =>
                      act({ action: "referral_status", id, patientId, status })
                    }
                  />
                </Card>
              )}
              {view === "audit" && (
                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle>Coordination history</CardTitle>
                      <CardDescription>
                        Append-only through this application. Timestamps are local.
                      </CardDescription>
                    </div>
                    <Button variant="secondary" onClick={exportRecords}>
                      <Download /> Export records
                    </Button>
                  </CardHeader>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Actor</TableHead>
                        <TableHead>Action & detail</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.events.map((event) => (
                        <TableRow key={event.id}>
                          <TableCell>{formatStamp(event.createdAt)}</TableCell>
                          <TableCell className="text-ink">{nameOf(event.patientId)}</TableCell>
                          <TableCell>{event.actor}</TableCell>
                          <TableCell>
                            <strong className="block text-ink">{event.action}</strong>
                            <span className="text-xs">{event.detail}</span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              )}
              {view === "agents" && (
                <AgentPanel
                  data={data}
                  selected={selected || patients[0]?.id || ""}
                  setSelected={setSelected}
                  busy={busy}
                  onRun={() =>
                    act({ action: "run", patientId: selected || patients[0]?.id || "" }, "Agent workflow completed")
                  }
                />
              )}
              {view === "accounts" && <AccessCodes patients={patients} />}
              {view === "guide" && <Guide onExport={exportRecords} />}
            </>
          )}

          <footer className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-xs text-faint sm:flex-row sm:justify-between">
            <span className="flex items-center gap-2">
              <HeartPulse className="size-3.5" />
              CareLoop AI · Closing the loop between visits
            </span>
            <span>Academic demonstration · Use fictional patient data only</span>
          </footer>
        </main>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent>{sidebar}</SheetContent>
      </Sheet>

      <Dialog open={!!modal} onOpenChange={(open) => !open && setModal("")}>
        <DialogContent className={modal === "patient" ? "max-w-3xl" : ""}>
          <DialogTitle>
            {modal === "patient"
              ? current?.name
              : modal === "intake"
                ? "Add a discharge record"
                : modal === "referral"
                  ? "Create a referral"
                  : "Record clinician review"}
          </DialogTitle>
          <DialogDescription>
            {modal === "intake"
              ? "Enter a fictional case. CareLoop will generate the initial follow-up tasks."
              : modal === "patient"
                ? "Care plan, patient updates and coordination history."
                : "Changes are saved with an audit event."}
          </DialogDescription>

          {modal === "intake" && (
            <IntakeForm
              draft={intakeDraft}
              setDraft={setIntakeDraft}
              busy={busy}
              onExtract={async (text) => {
                setBusy(true);
                try {
                  const result = await extractIntake({ data: { text } });
                  setIntakeDraft({
                    name: result.draft.name,
                    age: String(result.draft.age ?? ""),
                    diagnosis: result.draft.diagnosis,
                    medication: result.draft.medication,
                    clinician: result.draft.clinician,
                  });
                  toast.success("Draft ready. Verify each field before saving.");
                } catch (error) {
                  toast.error(errMsg(error));
                } finally {
                  setBusy(false);
                }
              }}
              onSubmit={async (values) => {
                if (
                  await act({
                    action: "intake",
                    ...values,
                    age: Number(values.age),
                  })
                ) {
                  setModal("");
                }
              }}
            />
          )}

          {modal === "patient" && current && (
            <PatientDetail
              patient={current}
              data={data}
              busy={busy}
              nameOf={nameOf}
              onComplete={(task) =>
                act({ action: "task", patientId: task.patientId, id: task.id })
              }
              onRemind={() => act({ action: "remind", patientId: current.id })}
              onReferral={() => setModal("referral")}
              onReview={() => {
                setNote("");
                setReviewRisk(current.risk === "Urgent" ? "Watch" : current.risk);
                setModal("review");
              }}
              onMessage={async (body) =>
                act({ action: "message", patientId: current.id, body })
              }
            />
          )}

          {modal === "review" && current && (
            <form
              className="mt-4 space-y-4"
              onSubmit={async (event) => {
                event.preventDefault();
                if (
                  await act({
                    action: "resolve",
                    patientId: current.id,
                    risk: reviewRisk as "Routine" | "Watch" | "Urgent",
                    note,
                  })
                ) {
                  setModal("patient");
                  setNote("");
                }
              }}
            >
              <div className="space-y-1.5">
                <Label>Clinician-assigned status</Label>
                <Select value={reviewRisk} onValueChange={setReviewRisk}>
                  <SelectTrigger aria-label="Reviewed status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Routine", "Watch", "Urgent"].map((value) => (
                      <SelectItem key={value} value={value}>
                        {value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="review-note">Review notes / reason for decision</Label>
                <Textarea
                  id="review-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  required
                  maxLength={1000}
                />
              </div>
              <p className="text-xs text-faint">
                Recording a non-urgent status closes open escalation tasks.
              </p>
              <Button disabled={busy} type="submit">
                Save clinician decision
              </Button>
            </form>
          )}

          {modal === "referral" && (
            <form
              className="mt-4 space-y-4"
              onSubmit={async (event) => {
                event.preventDefault();
                const form = Object.fromEntries(new FormData(event.currentTarget));
                if (
                  await act({
                    action: "referral",
                    patientId: selected || patients[0]?.id || "",
                    provider: String(form.provider),
                    reason: String(form.reason),
                    date: String(form.date),
                  })
                ) {
                  setModal("");
                }
              }}
            >
              <div className="space-y-1.5">
                <Label>Patient</Label>
                <Select value={selected || patients[0]?.id} onValueChange={setSelected}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="provider">Provider / specialty</Label>
                <Input id="provider" name="provider" required maxLength={150} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reason">Referral reason</Label>
                <Textarea id="reason" name="reason" required maxLength={500} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="date">Target appointment date</Label>
                <Input id="date" name="date" type="date" required />
              </div>
              <Button disabled={busy} type="submit">
                Create referral
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PatientTable({
  patients,
  query,
  setQuery,
  filter,
  setFilter,
  onOpen,
}: {
  patients: Patient[];
  query: string;
  setQuery: (v: string) => void;
  filter: string;
  setFilter: (v: string) => void;
  onOpen: (id: string) => void;
}) {
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="flex h-11 min-w-48 flex-1 items-center gap-2 rounded-md border border-line bg-surface px-3 text-muted">
          <Search className="size-4" />
          <input
            aria-label="Search patients"
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-faint"
            placeholder="Search patients or conditions…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-40" aria-label="Risk filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["All patients", "Routine", "Watch", "Urgent"].map((value) => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Care pathway</TableHead>
            <TableHead>Risk level</TableHead>
            <TableHead>Care team</TableHead>
            <TableHead>Next action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.map((patient) => (
            <TableRow key={patient.id}>
              <TableCell>
                <button
                  type="button"
                  className="flex items-center gap-3 text-left"
                  onClick={() => onOpen(patient.id)}
                >
                  <span className="grid size-9 place-items-center rounded-full bg-primary-soft text-xs font-medium text-primary">
                    {initials(patient.name)}
                  </span>
                  <span>
                    <strong className="block text-ink">{patient.name}</strong>
                    <small>
                      {patient.age} years · {patient.accessCode}
                    </small>
                  </span>
                </button>
              </TableCell>
              <TableCell>{patient.diagnosis}</TableCell>
              <TableCell>
                <RiskBadge value={patient.risk} />
              </TableCell>
              <TableCell>{patient.clinician}</TableCell>
              <TableCell>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary"
                  onClick={() => onOpen(patient.id)}
                >
                  {patient.risk === "Urgent" ? "Review alert" : "View care plan"}
                  <ArrowUpRight className="size-3.5" />
                </button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!patients.length && <p className="py-8 text-center text-sm text-muted">No matching patients.</p>}
    </>
  );
}

function TaskList({
  tasks,
  nameOf,
  busy,
  canComplete,
  onComplete,
}: {
  tasks: Task[];
  nameOf: (id: string) => string;
  busy: boolean;
  canComplete: boolean;
  onComplete: (task: Task) => void;
}) {
  if (!tasks.length) return <p className="py-6 text-sm text-muted">No follow-up tasks here.</p>;
  return (
    <div>
      {tasks.map((task) => (
        <div key={task.id} className="flex items-center gap-3 border-b border-line py-3.5 last:border-0">
          <button
            type="button"
            aria-label={"Complete " + task.title}
            disabled={busy || task.status === "Completed" || task.agent === "Risk assessment" || !canComplete}
            onClick={() => onComplete(task)}
            className={cn(
              "grid size-5 shrink-0 place-items-center rounded-sm border",
              task.status === "Completed"
                ? "border-primary bg-primary text-primary-fg"
                : "border-line bg-surface",
            )}
          >
            {task.status === "Completed" ? <Check className="size-3" /> : null}
          </button>
          <div className="min-w-0">
            <strong className="block text-sm font-medium text-ink">{task.title}</strong>
            <small>
              {nameOf(task.patientId)} · {task.agent}
            </small>
          </div>
          <span className="ml-auto text-right text-xs text-muted">
            {formatDay(task.due)}
            <small>{task.status}</small>
          </span>
        </div>
      ))}
    </div>
  );
}

function Overview({
  data,
  urgent,
  pending,
  visible,
  query,
  setQuery,
  filter,
  setFilter,
  onOpen,
  nameOf,
  onSeeTasks,
}: {
  data: WorkspaceData;
  urgent: Patient[];
  pending: Task[];
  visible: Patient[];
  query: string;
  setQuery: (v: string) => void;
  filter: string;
  setFilter: (v: string) => void;
  onOpen: (id: string) => void;
  nameOf: (id: string) => string;
  onSeeTasks: () => void;
}) {
  const stats = [
    [data.patients.length, "Active patients", "In the care loop", Users],
    [urgent.length, "Needs review", "Awaiting clinician action", Bell],
    [pending.length, "Open follow-ups", "Across all care plans", CalendarDays],
    [data.checkins.length, "Patient check-ins", "Updates received", HeartPulse],
  ] as const;

  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([n, label, sub, Icon], index) => (
          <Card key={label} className="p-4">
            <div className="flex items-center justify-between text-sm text-muted">
              {label}
              <Icon className="size-4" />
            </div>
            <strong
              className={cn(
                "mt-2 block font-display text-3xl font-medium tabular-nums",
                index === 1 && Number(n) > 0 ? "text-urgent" : "text-ink",
              )}
            >
              {n}
            </strong>
            <small>{sub}</small>
          </Card>
        ))}
      </div>
      {urgent.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-lg border border-urgent/20 bg-urgent-soft p-4 text-urgent">
          <div className="grid size-10 place-items-center rounded-md bg-surface">
            <Bell className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <strong className="text-sm">
              {urgent.length} {urgent.length === 1 ? "patient needs" : "patients need"} your attention
            </strong>
            <p className="mt-1 text-xs">
              Urgent alerts bypass automated follow-up and remain open until clinician review.
            </p>
          </div>
          <Button variant="secondary" onClick={() => onOpen(urgent[0].id)}>
            Review alerts <ArrowUpRight className="size-4" />
          </Button>
        </div>
      )}
      <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_16rem]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Patients in your care</CardTitle>
              <CardDescription>Prioritize the next right action.</CardDescription>
            </div>
            <span className="rounded-sm border border-line bg-canvas px-2 py-1 text-xs text-muted">
              {data.patients.length} patients
            </span>
          </CardHeader>
          <PatientTable
            patients={visible}
            query={query}
            setQuery={setQuery}
            filter={filter}
            setFilter={setFilter}
            onOpen={onOpen}
          />
        </Card>
        <Card className="bg-primary-soft/60">
          <p className="text-[11px] font-medium tracking-[0.16em] text-primary uppercase">
            The care loop
          </p>
          <h2 className="mt-2 font-display text-2xl">Connected by design.</h2>
          <p className="mt-2 text-sm text-muted">Four specialized modules. One coordinated journey.</p>
          {[
            ["01", "Scheduling", "Turns intake into follow-up tasks"],
            ["02", "Communication", "Delivers bounded app messages"],
            ["03", "Risk assessment", "Flags concerns for human review"],
            ["04", "Documentation", "Records every coordination action"],
          ].map(([n, t, d]) => (
            <div key={n} className="mt-4 flex gap-3 border-b border-primary/15 pb-4 last:border-0">
              <span className="grid size-8 shrink-0 place-items-center rounded-sm border border-primary/20 bg-surface text-xs text-primary">
                {n}
              </span>
              <div>
                <strong className="block text-sm">{t}</strong>
                <small>{d}</small>
              </div>
            </div>
          ))}
          <p className="mt-4 flex items-center gap-2 text-xs text-primary">
            <ShieldCheck className="size-3.5" /> Clinician override at every stage
          </p>
        </Card>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Follow-up queue</CardTitle>
            <button type="button" className="text-sm font-medium text-primary" onClick={onSeeTasks}>
              View all <ArrowUpRight className="inline size-3.5" />
            </button>
          </CardHeader>
          <TaskList
            tasks={pending.slice(0, 4)}
            nameOf={nameOf}
            busy
            canComplete={false}
            onComplete={() => {}}
          />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <span className="text-xs text-muted">Live care records</span>
          </CardHeader>
          {data.events.slice(0, 5).map((event) => (
            <div key={event.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
              <span className="grid size-8 place-items-center rounded-md bg-primary-soft text-primary">
                <Activity className="size-4" />
              </span>
              <div className="min-w-0">
                <strong className="block text-sm font-medium">{event.action}</strong>
                <small>
                  {nameOf(event.patientId ?? "")} · {event.actor}
                </small>
              </div>
              <small className="ml-auto whitespace-nowrap">
                {new Date(event.createdAt).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </small>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}

function PatientExperience({
  data,
  patientId,
  onSelect,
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
  onCheckin,
  onChat,
  nameOf,
}: {
  data: WorkspaceData;
  patientId: string;
  onSelect: (id: string) => void;
  isClinician: boolean;
  busy: boolean;
  severity: string;
  setSeverity: (v: string) => void;
  adherence: string;
  setAdherence: (v: string) => void;
  redFlag: string;
  setRedFlag: (v: string) => void;
  note: string;
  setNote: (v: string) => void;
  chatText: string;
  setChatText: (v: string) => void;
  onCheckin: () => void;
  onChat: () => void;
  nameOf: (id: string) => string;
}) {
  const patient = data.patients.find((p) => p.id === patientId) ?? data.patients[0];
  if (!patient) return null;
  const tasks = data.tasks.filter((t) => t.patientId === patient.id && t.status === "Pending");
  const inbox = data.messages.filter((m) => m.patientId === patient.id).slice(0, 6);

  return (
    <>
      <Card className="mb-5 flex flex-wrap items-center gap-3 p-4">
        <Label>{isClinician ? "Preview patient" : "Your care record"}</Label>
        <Select value={patient.id} onValueChange={onSelect}>
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {data.patients.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-xs text-muted">
          {isClinician
            ? "Clinician preview · patient access codes live under Access codes"
            : "Signed in as " + (data.profile?.name ?? "patient")}
        </span>
      </Card>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="font-display text-2xl">Hello, {patient.name.split(" ")[0]}</h2>
            <RiskBadge value={patient.risk} />
          </CardHeader>
          <p className="mb-4 text-sm text-muted">How have you been since your consultation?</p>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              onCheckin();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="severity">Symptom severity (0 = none, 10 = most severe)</Label>
              <Input
                id="severity"
                type="number"
                min={0}
                max={10}
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Medication adherence</Label>
              <Select value={adherence} onValueChange={setAdherence}>
                <SelectTrigger aria-label="Medication adherence">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Taken", "Missed", "Not prescribed"].map((value) => (
                    <SelectItem key={value} value={value}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Are you experiencing any of these symptoms?</Label>
              <Select value={redFlag} onValueChange={setRedFlag}>
                <SelectTrigger aria-label="Reported red flag">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["None", "Difficulty breathing", "Chest pain", "Fainting"].map((value) => (
                    <SelectItem key={value} value={value}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="note">Anything to share with your care team?</Label>
              <Textarea
                id="note"
                maxLength={1500}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Tell us how you are feeling…"
              />
            </div>
            <p className="text-xs text-faint">
              Free-text notes are recorded for review; they are not automatically triaged.
            </p>
            <Button disabled={busy} type="submit">
              <Send /> Submit check-in
            </Button>
          </form>
        </Card>
        <div className="space-y-5">
          <Card>
            <CardTitle>Ask your care coordinator</CardTitle>
            <p className="mt-1 mb-4 text-sm text-muted">
              Ask about your care plan, recorded prescriptions or referrals.
            </p>
            <form
              className="space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                onChat();
              }}
            >
              <Textarea
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                maxLength={1500}
                required
                placeholder="What appointments are recorded for me?"
              />
              <Button disabled={busy} type="submit">
                {busy ? "Coordinating…" : "Send message"}
              </Button>
            </form>
            <p className="mt-3 text-xs text-faint">
              Chat does not diagnose or change treatment. Use the check-in for symptoms.
            </p>
          </Card>
          <Card>
            <CardTitle>Your care inbox</CardTitle>
            {inbox.map((message) => (
              <div key={message.id} className="mt-3 rounded-md bg-primary-soft/70 p-3">
                <small>
                  {message.channel === "Patient" ? "You" : "CareLoop"} · {formatDay(message.createdAt)}
                </small>
                <p className="mt-1 text-sm">{message.body}</p>
              </div>
            ))}
          </Card>
          <Card>
            <CardTitle>Upcoming steps</CardTitle>
            <TaskList
              tasks={tasks}
              nameOf={nameOf}
              busy
              canComplete={false}
              onComplete={() => {}}
            />
          </Card>
        </div>
      </div>
    </>
  );
}

function PatientDetail({
  patient,
  data,
  busy,
  nameOf,
  onComplete,
  onRemind,
  onReferral,
  onReview,
  onMessage,
}: {
  patient: Patient;
  data: WorkspaceData;
  busy: boolean;
  nameOf: (id: string) => string;
  onComplete: (task: Task) => void;
  onRemind: () => void;
  onReferral: () => void;
  onReview: () => void;
  onMessage: (body: string) => Promise<boolean | void>;
}) {
  const tasks = data.tasks.filter((t) => t.patientId === patient.id);
  const checkins = data.checkins.filter((c) => c.patientId === patient.id);
  const messages = data.messages.filter((m) => m.patientId === patient.id);
  const pending = tasks.filter((t) => t.status === "Pending").length;
  const referrals = data.referrals.filter((r) => r.patientId === patient.id).length;

  return (
    <div className="mt-4">
      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <RiskBadge value={patient.risk} />
        <span>{patient.age} years</span>
        <span>{patient.clinician}</span>
      </div>
      {patient.risk !== "Routine" && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-urgent/20 bg-urgent-soft p-3 text-sm text-urgent">
          <span>{patient.reason}</span>
          <Button variant="secondary" size="sm" onClick={onReview}>
            Clinician review
          </Button>
        </div>
      )}
      <Tabs defaultValue="plan">
        <TabsList>
          <TabsTrigger value="plan">Care plan</TabsTrigger>
          <TabsTrigger value="updates">Check-ins</TabsTrigger>
          <TabsTrigger value="inbox">Inbox</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
        </TabsList>
        <TabsContent value="plan">
          <div className="rounded-md bg-canvas p-4">
            <small>Care pathway</small>
            <strong className="mt-1 mb-3 block">{patient.diagnosis}</strong>
            <small>Prescribed instructions</small>
            <p className="mt-1 text-sm">{patient.medication}</p>
          </div>
          <TaskList
            tasks={tasks}
            nameOf={nameOf}
            busy={busy}
            canComplete
            onComplete={onComplete}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" disabled={busy} onClick={onRemind}>
              <Bell /> Send app reminder
            </Button>
            <Button variant="secondary" onClick={onReferral}>
              <Plus /> Add referral
            </Button>
            <Button variant="secondary" onClick={onReview}>
              Record review
            </Button>
          </div>
        </TabsContent>
        <TabsContent value="updates">
          {checkins.map((checkin) => (
            <div key={checkin.id} className="mb-3 rounded-md bg-canvas p-4">
              <div className="flex items-center justify-between">
                <strong>{formatDay(checkin.createdAt)}</strong>
                <RiskBadge value={checkin.risk} />
              </div>
              <p className="mt-2 text-sm">
                Severity: {checkin.severity}/10 · Medication: {checkin.adherence}
              </p>
              <p className="text-sm">Reported red flag: {checkin.redFlag}</p>
              <p className="text-sm">{checkin.note || "No additional note."}</p>
            </div>
          ))}
          {!checkins.length && <p className="text-sm text-muted">Awaiting first patient check-in.</p>}
        </TabsContent>
        <TabsContent value="inbox">
          {messages.map((message) => (
            <div key={message.id} className="mb-3 rounded-md bg-primary-soft/70 p-3">
              <small>
                {formatDay(message.createdAt)} · {message.channel}
              </small>
              <p className="mt-1 text-sm">{message.body}</p>
            </div>
          ))}
          <form
            className="mt-4 space-y-3"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const body = String(new FormData(form).get("body") ?? "");
              if (await onMessage(body)) form.reset();
            }}
          >
            <Label htmlFor="msg">Message to patient</Label>
            <Textarea id="msg" name="body" required maxLength={1500} />
            <Button disabled={busy} type="submit">
              Send to app inbox
            </Button>
          </form>
        </TabsContent>
        <TabsContent value="summary">
          <div className="rounded-md bg-canvas p-4 text-sm leading-relaxed">
            <h2 className="font-display text-lg">Coordination summary</h2>
            <p className="mt-2">
              {patient.name}, age {patient.age}, is enrolled for {patient.diagnosis.toLowerCase()}{" "}
              under {patient.clinician}.
            </p>
            <p className="mt-2">
              Current status: <b>{patient.risk}</b>. {patient.reason}.
            </p>
            <p className="mt-2">
              {checkins.length} check-ins recorded; {pending} follow-up tasks open; {referrals}{" "}
              referrals tracked.
            </p>
            <small className="mt-3 block">
              Generated from saved records. This is a coordination summary, not a clinical assessment.
            </small>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function IntakeForm({
  draft,
  setDraft,
  busy,
  onExtract,
  onSubmit,
}: {
  draft: { name: string; age: string; diagnosis: string; medication: string; clinician: string };
  setDraft: (d: typeof draft) => void;
  busy: boolean;
  onExtract: (text: string) => Promise<void>;
  onSubmit: (values: typeof draft) => Promise<void>;
}) {
  const [source, setSource] = useState("");
  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-md bg-canvas p-4">
        <h3 className="font-medium">Extract a discharge draft</h3>
        <p className="mt-1 mb-3 text-xs text-faint">
          Optional: paste fictional discharge text. AI extracts a draft; you must verify every field.
        </p>
        <Textarea
          value={source}
          onChange={(e) => setSource(e.target.value)}
          maxLength={6000}
          placeholder="Patient name, age, care pathway, prescribed instructions and clinician…"
        />
        <Button
          className="mt-3"
          type="button"
          variant="secondary"
          disabled={busy || !source.trim()}
          onClick={() => onExtract(source)}
        >
          {busy ? "Extracting…" : "Extract with AI"}
        </Button>
      </div>
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          await onSubmit(draft);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <div className="space-y-1.5">
            <Label htmlFor="pname">Patient name</Label>
            <Input
              id="pname"
              required
              maxLength={100}
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              type="number"
              min={1}
              max={120}
              required
              value={draft.age}
              onChange={(e) => setDraft({ ...draft, age: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="dx">Diagnosis / care pathway</Label>
          <Input
            id="dx"
            required
            maxLength={300}
            value={draft.diagnosis}
            onChange={(e) => setDraft({ ...draft, diagnosis: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="med">Medication instructions from clinician</Label>
          <Textarea
            id="med"
            required
            maxLength={600}
            value={draft.medication}
            onChange={(e) => setDraft({ ...draft, medication: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="clin">Responsible clinician</Label>
          <Input
            id="clin"
            required
            maxLength={100}
            value={draft.clinician}
            onChange={(e) => setDraft({ ...draft, clinician: e.target.value })}
          />
        </div>
        <p className="text-xs text-faint">Verify all fields, including AI-extracted text, before creating the plan.</p>
        <Button disabled={busy} type="submit">
          Confirm and create care plan
        </Button>
      </form>
    </div>
  );
}

function ReferralTable({
  data,
  nameOf,
  busy,
  onStatus,
}: {
  data: WorkspaceData;
  nameOf: (id: string) => string;
  busy: boolean;
  onStatus: (
    id: string,
    patientId: string,
    status: "Requested" | "Scheduled" | "Completed" | "Cancelled",
  ) => void;
}) {
  if (!data.referrals.length) return <p className="text-sm text-muted">No referrals yet.</p>;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Patient / provider</TableHead>
          <TableHead>Reason</TableHead>
          <TableHead>Appointment</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.referrals.map((referral) => (
          <TableRow key={referral.id}>
            <TableCell>
              <strong className="block text-ink">{nameOf(referral.patientId)}</strong>
              <small>{referral.provider}</small>
            </TableCell>
            <TableCell>{referral.reason}</TableCell>
            <TableCell>{formatDay(referral.date)}</TableCell>
            <TableCell>
              <Select
                value={referral.status}
                onValueChange={(value) => {
                  if (!busy)
                    onStatus(
                      referral.id,
                      referral.patientId,
                      value as "Requested" | "Scheduled" | "Completed" | "Cancelled",
                    );
                }}
              >
                <SelectTrigger className="h-9 w-36" aria-label="Referral status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Requested", "Scheduled", "Completed", "Cancelled"].map((value) => (
                    <SelectItem key={value} value={value}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function AgentPanel({
  data,
  selected,
  setSelected,
  busy,
  onRun,
}: {
  data: WorkspaceData;
  selected: string;
  setSelected: (id: string) => void;
  busy: boolean;
  onRun: () => void;
}) {
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Coordination agents</CardTitle>
            <CardDescription>Actual execution traces, tool actions and model usage.</CardDescription>
          </div>
          <span className="rounded-sm border border-line bg-canvas px-2 py-1 text-xs">
            {data.model.label}
          </span>
        </CardHeader>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["01", "Risk assessment", "Structured safety rules"],
            ["02", "Scheduling", "Task reconciliation"],
            ["03", "Communication", "Bounded tool selection"],
            ["04", "Documentation", "Saved-record summaries"],
          ].map(([n, t, d]) => (
            <div key={n} className="rounded-md bg-primary-soft/70 p-4">
              <small>{n}</small>
              <strong className="mt-1 block text-sm">{t}</strong>
              <span className="mt-1 block text-xs text-muted">{d}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Select value={selected} onValueChange={setSelected}>
            <SelectTrigger className="w-56" aria-label="Workflow patient">
              <SelectValue placeholder="Select patient" />
            </SelectTrigger>
            <SelectContent>
              {data.patients.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button disabled={busy || !selected} onClick={onRun}>
            {busy ? "Running…" : "Run coordination"}
          </Button>
        </div>
        <p className="mt-3 text-xs text-faint">
          Intake and check-ins automatically trigger the graph. Patient chat uses a language model
          to select an allowed coordination tool when AI is connected. Urgent cases bypass AI.
        </p>
        {!data.model.configured && (
          <p className="mt-3 rounded-md bg-watch-soft p-3 text-sm text-watch">
            AI is not connected. Workflows currently run in rules-only mode.
          </p>
        )}
      </Card>
      <Card>
        <CardTitle>Agent runs</CardTitle>
        {!data.agentRuns.length && (
          <p className="mt-3 text-sm text-muted">
            Submit a check-in or run coordination to see the first trace.
          </p>
        )}
        {data.agentRuns.map((run) => (
          <details key={run.id} className="mt-3 rounded-md border border-line p-4">
            <summary className="flex cursor-pointer flex-wrap items-center gap-3">
              <span className="mr-auto">
                <strong className="block text-sm">
                  {data.patients.find((p) => p.id === run.patientId)?.name ?? "Patient"}
                </strong>
                <small>
                  {run.trigger} · {formatStamp(run.createdAt)}
                </small>
              </span>
              <span className="rounded-sm border border-line px-2 py-0.5 text-xs">{run.status}</span>
              <span className="text-xs text-muted">{run.mode}</span>
            </summary>
            <div className="mt-3">
              {run.trace.map((trace, index) => (
                <div key={index} className="border-t border-line py-3">
                  <div className="flex justify-between gap-3">
                    <strong className="text-sm">{trace.agent}</strong>
                    <span className="text-xs text-muted">
                      {trace.status} · {trace.ms} ms
                    </span>
                  </div>
                  <p className="mt-1 text-sm">{trace.detail}</p>
                </div>
              ))}
              {run.summary ? <div className="rounded-md bg-canvas p-3 text-sm">{run.summary}</div> : null}
            </div>
          </details>
        ))}
      </Card>
    </div>
  );
}

function AccessCodes({ patients }: { patients: Patient[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardTitle>Invite a patient</CardTitle>
        <p className="mt-2 text-sm text-muted">
          Patients create their own login, then enter the access code from their care record.
          That keeps credentials with Better Auth instead of shared passwords.
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted">
          <li>Ask the patient to create an account and choose Patient.</li>
          <li>Share the six-character code on their record.</li>
          <li>They will only see that one care plan, check-in and inbox.</li>
        </ol>
      </Card>
      <Card>
        <CardTitle>Workspace access codes</CardTitle>
        {patients.map((patient) => (
          <div key={patient.id} className="mt-3 rounded-md bg-canvas p-3">
            <strong className="block">{patient.name}</strong>
            <p className="font-mono text-sm tracking-[0.2em]">{patient.accessCode}</p>
            <small>
              {patient.linkedUserId ? "Linked to a patient account" : "Waiting to be claimed"}
            </small>
          </div>
        ))}
      </Card>
    </div>
  );
}

function Guide({ onExport }: { onExport: () => void }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="space-y-4 text-sm leading-relaxed">
        <CardTitle>Demonstrate the complete care loop</CardTitle>
        <ol className="list-decimal space-y-2 pl-5 text-muted">
          <li>Open a patient and inspect the generated care plan.</li>
          <li>Switch to Patient experience and choose that patient.</li>
          <li>Submit a check-in with severity 5 to demonstrate Watch.</li>
          <li>Submit a reported red flag to demonstrate Urgent.</li>
          <li>Return to the clinician workspace and review the alert.</li>
          <li>Record a clinician decision. Complete a follow-up task and update a referral.</li>
          <li>Open the audit trail to inspect and export the full sequence.</li>
        </ol>
        <h3 className="font-display text-lg">Academic project</h3>
        <p>Vishal Agrahari · Rehan Arvi · Krishna Prajapati</p>
        <p>
          Smt. Indira Gandhi College of Engineering
          <br />
          Internal guide: Prof. Shagufta Khanum
        </p>
      </Card>
      <Card className="space-y-4 text-sm leading-relaxed text-muted">
        <CardTitle>Implementation boundaries</CardTitle>
        <p>
          <b className="text-ink">Working:</b> persistent intake, follow-up tasks, app inbox,
          structured check-ins, deterministic risk rules, clinician review, referrals and event logging.
        </p>
        <p>
          <b className="text-ink">Demonstration policy v1:</b> a reported red flag or severity 8–10
          produces Urgent; severity 4–7 or a missed dose produces Watch; other structured responses
          produce Routine. Existing Urgent status stays open until clinician review.
        </p>
        <p>
          <b className="text-ink">Not clinically validated:</b> these rules are not NEWS2, diagnosis
          or treatment guidance. Use fictional data only.
        </p>
        <Button variant="secondary" onClick={onExport}>
          <Download /> Export project records
        </Button>
      </Card>
    </div>
  );
}
