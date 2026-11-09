export type Role = "clinician" | "patient";
export type Risk = "Routine" | "Watch" | "Urgent";
export type TaskStatus = "Pending" | "Completed";
export type ReferralStatus = "Requested" | "Scheduled" | "Completed" | "Cancelled";
export type Adherence = "Taken" | "Missed" | "Not prescribed";
export type RedFlag = "None" | "Difficulty breathing" | "Chest pain" | "Fainting";

export type Profile = {
  userId: string;
  name: string;
  role: Role;
  linkedPatientId: string | null;
  createdAt: string;
};

export type Patient = {
  id: string;
  ownerId: string;
  name: string;
  age: number;
  diagnosis: string;
  medication: string;
  clinician: string;
  risk: Risk;
  reason: string;
  accessCode: string;
  linkedUserId: string | null;
  createdAt: string;
};

export type Task = {
  id: string;
  ownerId: string;
  patientId: string;
  title: string;
  due: string;
  status: TaskStatus;
  agent: string;
};

export type Referral = {
  id: string;
  ownerId: string;
  patientId: string;
  provider: string;
  reason: string;
  status: ReferralStatus;
  date: string;
};

export type CareEvent = {
  id: number;
  ownerId: string;
  patientId: string | null;
  actor: string;
  action: string;
  detail: string;
  createdAt: string;
};

export type Checkin = {
  id: string;
  ownerId: string;
  patientId: string;
  severity: number;
  adherence: Adherence;
  redFlag: RedFlag;
  note: string;
  risk: Risk;
  createdAt: string;
};

export type CareMessage = {
  id: string;
  ownerId: string;
  patientId: string;
  body: string;
  channel: string;
  createdAt: string;
};

export type AgentTrace = {
  agent: string;
  status: string;
  detail: string;
  ms: number;
};

export type AgentRun = {
  id: string;
  ownerId: string;
  patientId: string;
  trigger: string;
  status: string;
  mode: string;
  trace: AgentTrace[];
  summary: string;
  createdAt: string;
};

export type ModelStatus = {
  configured: boolean;
  label: string;
};

export type WorkspaceData = {
  profile: Profile | null;
  patients: Patient[];
  tasks: Task[];
  referrals: Referral[];
  events: CareEvent[];
  checkins: Checkin[];
  messages: CareMessage[];
  agentRuns: AgentRun[];
  model: ModelStatus;
};

export const NAV_ITEMS = [
  { id: "overview", label: "Care overview" },
  { id: "patients", label: "Patients" },
  { id: "tasks", label: "Follow-up tasks" },
  { id: "referrals", label: "Referrals" },
  { id: "audit", label: "Audit trail" },
  { id: "agents", label: "Agent activity" },
  { id: "accounts", label: "Access codes" },
  { id: "guide", label: "Project guide" },
] as const;

export type NavId = (typeof NAV_ITEMS)[number]["id"];
