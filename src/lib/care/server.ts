import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql, type Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { runCare } from "./agents";
import { modelJSON, modelStatus } from "./ai.server";
import { assess } from "./risk";
import { SAMPLE_PATIENTS } from "./sample";
import type {
  Adherence,
  AgentRun,
  AgentTrace,
  CareEvent,
  CareMessage,
  Checkin,
  Patient,
  Profile,
  RedFlag,
  Referral,
  ReferralStatus,
  Risk,
  Role,
  Task,
  WorkspaceData,
} from "./types";

class CareError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function day(offset = 0) {
  return new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
}

function stamp() {
  return new Date().toISOString();
}

function accessCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

function str(value: unknown, max: number, label = "This field") {
  if (typeof value !== "string" || !value.trim() || value.length > max) {
    throw new CareError(400, `${label} is required.`);
  }
  return value.trim();
}

type ProfileRow = {
  user_id: string;
  name: string;
  role: Role;
  linked_patient_id: string | null;
  created_at: string;
};

type PatientRow = {
  id: string;
  owner_id: string;
  name: string;
  age: number;
  diagnosis: string;
  medication: string;
  clinician: string;
  risk: Risk;
  reason: string;
  access_code: string;
  linked_user_id: string | null;
  created_at: string;
};

function mapProfile(row: ProfileRow): Profile {
  return {
    userId: row.user_id,
    name: row.name,
    role: row.role,
    linkedPatientId: row.linked_patient_id,
    createdAt: row.created_at,
  };
}

function mapPatient(row: PatientRow): Patient {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    age: Number(row.age),
    diagnosis: row.diagnosis,
    medication: row.medication,
    clinician: row.clinician,
    risk: row.risk,
    reason: row.reason,
    accessCode: row.access_code,
    linkedUserId: row.linked_user_id,
    createdAt: row.created_at,
  };
}

async function loadProfile(sql: Sql, userId: string) {
  const rows = await sql<ProfileRow>`
    select user_id, name, role, linked_patient_id, created_at
    from profiles where user_id = ${userId}
  `;
  return rows[0] ? mapProfile(rows[0]) : null;
}

async function requireProfile(sql: Sql, userId: string) {
  const profile = await loadProfile(sql, userId);
  if (!profile) throw new CareError(409, "Finish setting up your workspace first.");
  return profile;
}

function requireClinician(profile: Profile) {
  if (profile.role !== "clinician") {
    throw new CareError(403, "Only a clinician can perform this action.");
  }
}

async function patientFor(
  sql: Sql,
  profile: Profile,
  patientId: string,
): Promise<Patient> {
  if (profile.role === "patient") {
    if (profile.linkedPatientId !== patientId) {
      throw new CareError(403, "You can only access your own care record.");
    }
    const rows = await sql<PatientRow>`
      select * from patients where id = ${patientId}
    `;
    if (!rows[0]) throw new CareError(404, "Patient not found");
    return mapPatient(rows[0]);
  }
  const rows = await sql<PatientRow>`
    select * from patients where id = ${patientId} and owner_id = ${profile.userId}
  `;
  if (!rows[0]) throw new CareError(404, "Patient not found");
  return mapPatient(rows[0]);
}

async function addEvent(
  sql: Sql,
  ownerId: string,
  patientId: string | null,
  actor: string,
  action: string,
  detail: string,
) {
  await sql`
    insert into events (owner_id, patient_id, actor, action, detail, created_at)
    values (${ownerId}, ${patientId}, ${actor}, ${action}, ${detail}, ${stamp()})
  `;
}

async function seedWorkspace(sql: Sql, ownerId: string, actorName: string) {
  const existing = await sql<{ n: number }>`
    select count(*)::int as n from patients where owner_id = ${ownerId}
  `;
  if ((existing[0]?.n ?? 0) > 0) {
    throw new CareError(409, "Sample records can only be loaded into an empty workspace.");
  }

  const runIds: string[] = [];
  for (const sample of SAMPLE_PATIENTS) {
    const id = crypto.randomUUID();
    const code = accessCode();
    await sql`
      insert into patients (
        id, owner_id, name, age, diagnosis, medication, clinician,
        risk, reason, access_code, linked_user_id, created_at
      ) values (
        ${id}, ${ownerId}, ${sample.name}, ${sample.age}, ${sample.diagnosis},
        ${sample.medication}, ${sample.clinician}, ${sample.risk}, ${sample.reason},
        ${code}, null, ${stamp()}
      )
    `;
    await addEvent(sql, ownerId, id, actorName, "Discharge recorded", sample.diagnosis);

    if (sample.checkin) {
      await sql`
        insert into checkins (
          id, owner_id, patient_id, severity, adherence, red_flag, note, risk, created_at
        ) values (
          ${crypto.randomUUID()}, ${ownerId}, ${id}, ${sample.checkin.severity},
          ${sample.checkin.adherence}, ${sample.checkin.redFlag}, ${sample.checkin.note},
          ${sample.risk}, ${stamp()}
        )
      `;
      await addEvent(
        sql,
        ownerId,
        id,
        "Risk assessment",
        `${sample.risk} classification`,
        sample.reason,
      );
      if (sample.risk === "Urgent") {
        await sql`
          insert into tasks (id, owner_id, patient_id, title, due, status, agent)
          values (
            ${crypto.randomUUID()}, ${ownerId}, ${id}, 'Clinician review required',
            ${day()}, 'Pending', 'Risk assessment'
          )
        `;
      }
    } else {
      runIds.push(id);
    }

    if (sample.referral) {
      await sql`
        insert into referrals (id, owner_id, patient_id, provider, reason, status, date)
        values (
          ${crypto.randomUUID()}, ${ownerId}, ${id}, ${sample.referral.provider},
          ${sample.referral.reason}, 'Requested', ${day(sample.referral.dateOffset)}
        )
      `;
    }

    await sql`
      insert into tasks (id, owner_id, patient_id, title, due, status, agent)
      values (
        ${crypto.randomUUID()}, ${ownerId}, ${id}, 'Complete post-consultation check-in',
        ${day()}, 'Pending', 'Scheduling'
      )
    `;
    await sql`
      insert into tasks (id, owner_id, patient_id, title, due, status, agent)
      values (
        ${crypto.randomUUID()}, ${ownerId}, ${id}, 'Confirm prescribed medication schedule',
        ${day(1)}, 'Pending', 'Scheduling'
      )
    `;
    await sql`
      insert into tasks (id, owner_id, patient_id, title, due, status, agent)
      values (
        ${crypto.randomUUID()}, ${ownerId}, ${id}, 'Attend clinician follow-up',
        ${day(7)}, 'Pending', 'Scheduling'
      )
    `;
    await sql`
      insert into messages (id, owner_id, patient_id, body, channel, created_at)
      values (
        ${crypto.randomUUID()}, ${ownerId}, ${id},
        ${"Your care plan is ready. Please complete your first check-in and review your follow-up tasks."},
        'App', ${stamp()}
      )
    `;
  }
  return runIds;
}

async function loadWorkspace(sql: Sql, profile: Profile): Promise<WorkspaceData> {
  const ownerFilter =
    profile.role === "clinician" ? profile.userId : null;
  const patientId = profile.role === "patient" ? profile.linkedPatientId : null;

  const patientRows =
    profile.role === "clinician"
      ? await sql<PatientRow>`
          select * from patients where owner_id = ${profile.userId}
          order by created_at desc
        `
      : patientId
        ? await sql<PatientRow>`select * from patients where id = ${patientId}`
        : [];

  const ownerId = ownerFilter ?? patientRows[0]?.owner_id ?? profile.userId;
  const pid = patientId;

  const tasks =
    profile.role === "clinician"
      ? await sql<Task>`
          select id, owner_id as "ownerId", patient_id as "patientId", title, due, status, agent
          from tasks where owner_id = ${ownerId} order by due
        `
      : pid
        ? await sql<Task>`
            select id, owner_id as "ownerId", patient_id as "patientId", title, due, status, agent
            from tasks where patient_id = ${pid} order by due
          `
        : [];

  const referrals =
    profile.role === "clinician"
      ? await sql<Referral>`
          select id, owner_id as "ownerId", patient_id as "patientId", provider, reason, status, date
          from referrals where owner_id = ${ownerId} order by date
        `
      : pid
        ? await sql<Referral>`
            select id, owner_id as "ownerId", patient_id as "patientId", provider, reason, status, date
            from referrals where patient_id = ${pid} order by date
          `
        : [];

  const events =
    profile.role === "clinician"
      ? await sql<CareEvent>`
          select id, owner_id as "ownerId", patient_id as "patientId", actor, action, detail,
                 created_at as "createdAt"
          from events where owner_id = ${ownerId} order by id desc limit 80
        `
      : pid
        ? await sql<CareEvent>`
            select id, owner_id as "ownerId", patient_id as "patientId", actor, action, detail,
                   created_at as "createdAt"
            from events where patient_id = ${pid} order by id desc limit 40
          `
        : [];

  const checkins =
    profile.role === "clinician"
      ? await sql<Checkin>`
          select id, owner_id as "ownerId", patient_id as "patientId", severity, adherence,
                 red_flag as "redFlag", note, risk, created_at as "createdAt"
          from checkins where owner_id = ${ownerId} order by created_at desc
        `
      : pid
        ? await sql<Checkin>`
            select id, owner_id as "ownerId", patient_id as "patientId", severity, adherence,
                   red_flag as "redFlag", note, risk, created_at as "createdAt"
            from checkins where patient_id = ${pid} order by created_at desc
          `
        : [];

  const messages =
    profile.role === "clinician"
      ? await sql<CareMessage>`
          select id, owner_id as "ownerId", patient_id as "patientId", body, channel,
                 created_at as "createdAt"
          from messages where owner_id = ${ownerId} order by created_at desc
        `
      : pid
        ? await sql<CareMessage>`
            select id, owner_id as "ownerId", patient_id as "patientId", body, channel,
                   created_at as "createdAt"
            from messages where patient_id = ${pid} order by created_at desc
          `
        : [];

  const agentRuns: AgentRun[] =
    profile.role === "clinician"
      ? (
          await sql<{
            id: string;
            owner_id: string;
            patient_id: string;
            trigger: string;
            status: string;
            mode: string;
            trace: string;
            summary: string;
            created_at: string;
          }>`
            select * from agent_runs where owner_id = ${ownerId}
            order by created_at desc limit 40
          `
        ).map((row) => ({
          id: row.id,
          ownerId: row.owner_id,
          patientId: row.patient_id,
          trigger: row.trigger,
          status: row.status,
          mode: row.mode,
          trace: parseTrace(row.trace),
          summary: row.summary,
          createdAt: row.created_at,
        }))
      : [];

  return {
    profile,
    patients: patientRows.map(mapPatient),
    tasks,
    referrals,
    events,
    checkins,
    messages,
    agentRuns,
    model: modelStatus(),
  };
}

function parseTrace(raw: string): AgentTrace[] {
  try {
    const parsed = JSON.parse(raw) as AgentTrace[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const getWorkspace = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<WorkspaceData> => {
    const sql = await getSql();
    const profile = await loadProfile(sql, context.userId);
    if (!profile) {
      return {
        profile: null,
        patients: [],
        tasks: [],
        referrals: [],
        events: [],
        checkins: [],
        messages: [],
        agentRuns: [],
        model: modelStatus(),
      };
    }
    return loadWorkspace(sql, profile);
  });

export const createProfile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      name: z.string().trim().min(1).max(100),
      role: z.enum(["clinician", "patient"]),
      accessCode: z.string().trim().max(12).optional(),
    }),
  )
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const existing = await loadProfile(sql, context.userId);
    if (existing) return loadWorkspace(sql, existing);

    let linkedPatientId: string | null = null;
    let ownerForSeed: string | null = null;

    if (data.role === "patient") {
      const code = (data.accessCode ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (code) {
        const match = await sql<PatientRow>`
          select * from patients where access_code = ${code}
        `;
        const patient = match[0];
        if (!patient) throw new CareError(400, "That access code was not found.");
        if (patient.linked_user_id && patient.linked_user_id !== context.userId) {
          throw new CareError(409, "This care record is already linked to another account.");
        }
        linkedPatientId = patient.id;
        await sql`
          update patients set linked_user_id = ${context.userId}
          where id = ${patient.id} and owner_id = ${patient.owner_id}
        `;
      } else {
        const id = crypto.randomUUID();
        linkedPatientId = id;
        ownerForSeed = context.userId;
        await sql`
          insert into patients (
            id, owner_id, name, age, diagnosis, medication, clinician,
            risk, reason, access_code, linked_user_id, created_at
          ) values (
            ${id}, ${context.userId}, ${data.name}, 35, 'Personal care follow-up',
            'Follow the instructions recorded by your clinician.', ${data.name},
            'Routine', 'Awaiting first check-in', ${accessCode()}, ${context.userId}, ${stamp()}
          )
        `;
        await sql`
          insert into tasks (id, owner_id, patient_id, title, due, status, agent)
          values (
            ${crypto.randomUUID()}, ${context.userId}, ${id},
            'Complete post-consultation check-in', ${day()}, 'Pending', 'Scheduling'
          )
        `;
        await addEvent(
          sql,
          context.userId,
          id,
          data.name,
          "Discharge recorded",
          "Personal care follow-up",
        );
      }
    }

    await sql`
      insert into profiles (user_id, name, role, linked_patient_id, created_at)
      values (${context.userId}, ${data.name}, ${data.role}, ${linkedPatientId}, ${stamp()})
    `;

    if (data.role === "clinician") {
      try {
        await seedWorkspace(sql, context.userId, data.name);
      } catch {
        /* empty-workspace seed is best-effort */
      }
    } else if (ownerForSeed && linkedPatientId) {
      try {
        await runCare(sql, {
          ownerId: ownerForSeed,
          patientId: linkedPatientId,
          trigger: "intake",
        });
      } catch {
        /* record already saved */
      }
    }

    const profile = await requireProfile(sql, context.userId);
    return loadWorkspace(sql, profile);
  });

const CareAction = z.discriminatedUnion("action", [
  z.object({ action: z.literal("seed") }),
  z.object({
    action: z.literal("intake"),
    name: z.string(),
    age: z.coerce.number(),
    diagnosis: z.string(),
    medication: z.string(),
    clinician: z.string(),
  }),
  z.object({
    action: z.literal("checkin"),
    patientId: z.string(),
    severity: z.coerce.number(),
    adherence: z.enum(["Taken", "Missed", "Not prescribed"]),
    redFlag: z.enum(["None", "Difficulty breathing", "Chest pain", "Fainting"]),
    note: z.string().optional(),
  }),
  z.object({
    action: z.literal("resolve"),
    patientId: z.string(),
    risk: z.enum(["Routine", "Watch", "Urgent"]),
    note: z.string(),
  }),
  z.object({ action: z.literal("task"), patientId: z.string(), id: z.string() }),
  z.object({
    action: z.literal("referral"),
    patientId: z.string(),
    provider: z.string(),
    reason: z.string(),
    date: z.string(),
  }),
  z.object({
    action: z.literal("referral_status"),
    patientId: z.string(),
    id: z.string(),
    status: z.enum(["Requested", "Scheduled", "Completed", "Cancelled"]),
  }),
  z.object({
    action: z.literal("message"),
    patientId: z.string(),
    body: z.string(),
  }),
  z.object({ action: z.literal("remind"), patientId: z.string() }),
  z.object({ action: z.literal("run"), patientId: z.string() }),
  z.object({ action: z.literal("chat"), patientId: z.string(), text: z.string() }),
]);

export const careAction = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(CareAction)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const profile = await requireProfile(sql, context.userId);
    let agentWarning = "";
    const runIds: { ownerId: string; patientId: string; trigger: string; text?: string }[] =
      [];

    if (data.action === "seed") {
      requireClinician(profile);
      await seedWorkspace(sql, profile.userId, profile.name);
    } else if (data.action === "intake") {
      requireClinician(profile);
      const age = data.age;
      if (!Number.isInteger(age) || age < 1 || age > 120) {
        throw new CareError(400, "Age must be 1–120.");
      }
      const id = crypto.randomUUID();
      await sql`
        insert into patients (
          id, owner_id, name, age, diagnosis, medication, clinician,
          risk, reason, access_code, linked_user_id, created_at
        ) values (
          ${id}, ${profile.userId}, ${str(data.name, 100, "Patient name")}, ${age},
          ${str(data.diagnosis, 300, "Diagnosis")}, ${str(data.medication, 600, "Medication")},
          ${str(data.clinician, 100, "Clinician")}, 'Routine', 'Awaiting first check-in',
          ${accessCode()}, null, ${stamp()}
        )
      `;
      await addEvent(sql, profile.userId, id, profile.name, "Discharge recorded", data.diagnosis);
      runIds.push({ ownerId: profile.userId, patientId: id, trigger: "intake" });
    } else {
      if (data.action !== "checkin" && data.action !== "chat") requireClinician(profile);
      const patient = await patientFor(sql, profile, data.patientId);
      const ownerId = patient.ownerId;

      if (data.action === "checkin") {
        if (!Number.isInteger(data.severity) || data.severity < 0 || data.severity > 10) {
          throw new CareError(400, "Severity must be 0–10.");
        }
        const result = assess(
          data.severity,
          data.adherence as Adherence,
          data.redFlag as RedFlag,
        );
        const note = typeof data.note === "string" ? data.note.slice(0, 1500) : "";
        await sql`
          insert into checkins (
            id, owner_id, patient_id, severity, adherence, red_flag, note, risk, created_at
          ) values (
            ${crypto.randomUUID()}, ${ownerId}, ${patient.id}, ${data.severity},
            ${data.adherence}, ${data.redFlag}, ${note}, ${result.risk}, ${stamp()}
          )
        `;
        await sql`
          update patients
          set risk = case when risk = 'Urgent' then risk else ${result.risk} end,
              reason = case when risk = 'Urgent' then reason else ${result.reason} end
          where id = ${patient.id} and owner_id = ${ownerId}
        `;
        await sql`
          update tasks set status = 'Completed'
          where owner_id = ${ownerId} and patient_id = ${patient.id}
            and title = 'Complete post-consultation check-in' and status = 'Pending'
        `;
        if (result.risk === "Urgent") {
          await sql`
            insert into tasks (id, owner_id, patient_id, title, due, status, agent)
            select ${crypto.randomUUID()}, ${ownerId}, ${patient.id}, 'Clinician review required',
                   ${day()}, 'Pending', 'Risk assessment'
            where not exists (
              select 1 from tasks
              where owner_id = ${ownerId} and patient_id = ${patient.id}
                and title = 'Clinician review required' and status = 'Pending'
            )
          `;
        }
        await addEvent(
          sql,
          ownerId,
          patient.id,
          "Risk assessment",
          `${result.risk} classification`,
          result.reason + " · Policy v1",
        );
        await addEvent(
          sql,
          ownerId,
          patient.id,
          "Documentation",
          "Check-in recorded",
          `Severity ${data.severity}/10; medication ${data.adherence}. ${note}`,
        );
        runIds.push({ ownerId, patientId: patient.id, trigger: "checkin" });
      } else if (data.action === "resolve") {
        const note = str(data.note, 1000, "Review notes");
        await sql`
          update patients set risk = ${data.risk}, reason = ${"Clinician review: " + note}
          where id = ${patient.id} and owner_id = ${ownerId}
        `;
        if (data.risk !== "Urgent") {
          await sql`
            update tasks set status = 'Completed'
            where owner_id = ${ownerId} and patient_id = ${patient.id}
              and agent = 'Risk assessment'
          `;
        }
        await addEvent(
          sql,
          ownerId,
          patient.id,
          profile.name,
          "Clinical review recorded",
          `${patient.risk} → ${data.risk}. ${note}`,
        );
      } else if (data.action === "task") {
        const tasks = await sql<{ id: string; title: string; status: string; agent: string }>`
          select id, title, status, agent from tasks
          where id = ${data.id} and patient_id = ${patient.id} and owner_id = ${ownerId}
        `;
        const task = tasks[0];
        if (!task) throw new CareError(400, "Task not found.");
        if (task.agent === "Risk assessment") {
          throw new CareError(400, "Use clinician review to resolve an escalation.");
        }
        if (task.status === "Completed") throw new CareError(400, "Task is already completed.");
        await sql`
          update tasks set status = 'Completed'
          where id = ${task.id} and owner_id = ${ownerId}
        `;
        await addEvent(sql, ownerId, patient.id, profile.name, "Task completed", task.title);
      } else if (data.action === "referral") {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(Date.parse(data.date))) {
          throw new CareError(400, "Choose a valid date.");
        }
        await sql`
          insert into referrals (id, owner_id, patient_id, provider, reason, status, date)
          values (
            ${crypto.randomUUID()}, ${ownerId}, ${patient.id},
            ${str(data.provider, 150, "Provider")}, ${str(data.reason, 500, "Reason")},
            'Requested', ${data.date}
          )
        `;
        await addEvent(sql, ownerId, patient.id, "Scheduling", "Referral requested", data.provider);
      } else if (data.action === "referral_status") {
        const rows = await sql<{ id: string }>`
          select id from referrals
          where id = ${data.id} and patient_id = ${patient.id} and owner_id = ${ownerId}
        `;
        if (!rows[0]) throw new CareError(400, "Referral not found.");
        await sql`
          update referrals set status = ${data.status as ReferralStatus}
          where id = ${data.id} and owner_id = ${ownerId}
        `;
        await addEvent(sql, ownerId, patient.id, profile.name, "Referral updated", data.status);
      } else if (data.action === "message") {
        await sql`
          insert into messages (id, owner_id, patient_id, body, channel, created_at)
          values (
            ${crypto.randomUUID()}, ${ownerId}, ${patient.id},
            ${str(data.body, 1500, "Message")}, 'App', ${stamp()}
          )
        `;
        await addEvent(
          sql,
          ownerId,
          patient.id,
          "Communication",
          "Message delivered",
          "App inbox; authored by " + profile.name,
        );
      } else if (data.action === "remind") {
        const body = `Hello ${patient.name.split(" ")[0]}, this is a reminder to complete your care plan tasks. Please open your check-in when convenient.`;
        await sql`
          insert into messages (id, owner_id, patient_id, body, channel, created_at)
          values (${crypto.randomUUID()}, ${ownerId}, ${patient.id}, ${body}, 'App', ${stamp()})
        `;
        await addEvent(sql, ownerId, patient.id, "Communication", "Reminder delivered", "App inbox");
      } else if (data.action === "run") {
        runIds.push({ ownerId, patientId: patient.id, trigger: "manual" });
      } else if (data.action === "chat") {
        const text = str(data.text, 1500, "Message");
        await sql`
          insert into messages (id, owner_id, patient_id, body, channel, created_at)
          values (${crypto.randomUUID()}, ${ownerId}, ${patient.id}, ${text}, 'Patient', ${stamp()})
        `;
        await addEvent(
          sql,
          ownerId,
          patient.id,
          profile.name,
          "Patient message received",
          "Message saved to inbox for care-team review.",
        );
        runIds.push({ ownerId, patientId: patient.id, trigger: "chat", text });
      }
    }

    for (const run of runIds) {
      try {
        await runCare(sql, run);
      } catch {
        agentWarning =
          "Your record was saved, but agent processing did not finish. A clinician can retry from Agent activity.";
      }
    }

    return { ok: true as const, agentWarning };
  });

export const extractIntake = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ text: z.string().trim().min(1).max(6000) }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const profile = await requireProfile(sql, context.userId);
    requireClinician(profile);
    if (!modelStatus().configured) {
      throw new CareError(503, "AI is not available in this environment.");
    }
    const output = await modelJSON(
      'Extract only explicitly present information from this fictional discharge text. Return {"name":"","age":null,"diagnosis":"","medication":"","clinician":""}. Copy diagnosis, medication instructions and clinician verbatim from source. Never invent values, doses, schedules or clinical advice. Missing text fields must be empty; missing age null. This is a draft for clinician confirmation.',
      { discharge: data.text },
    );
    const draft = {
      name: typeof output.name === "string" ? output.name.slice(0, 100) : "",
      diagnosis: typeof output.diagnosis === "string" ? output.diagnosis.slice(0, 300) : "",
      medication: typeof output.medication === "string" ? output.medication.slice(0, 600) : "",
      clinician: typeof output.clinician === "string" ? output.clinician.slice(0, 100) : "",
      age:
        typeof output.age === "number" &&
        Number.isInteger(output.age) &&
        output.age > 0 &&
        output.age <= 120
          ? output.age
          : "",
    };
    await addEvent(
      sql,
      profile.userId,
      null,
      profile.name,
      "AI intake draft prepared",
      "Unconfirmed extraction; no patient record created.",
    );
    return { draft };
  });

export const testAiConnection = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const profile = await requireProfile(sql, context.userId);
    requireClinician(profile);
    const result = await modelJSON('Return {"ok":true}. This is a connection test.', {
      test: true,
    });
    if (result.ok !== true) throw new CareError(502, "Model returned an unexpected response.");
    return { ok: true as const, message: "Model connection verified." };
  });
