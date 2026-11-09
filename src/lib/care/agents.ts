import type { Sql } from "@/lib/db";
import { responseFor } from "./risk";
import { modelJSON, modelStatus } from "./ai.server";
import type { AgentTrace, Risk } from "./types";

const INTENTS = [
  "plan",
  "appointments",
  "medication",
  "contact_team",
  "checkin",
] as const;
type Intent = (typeof INTENTS)[number];

function day(offset = 0) {
  return new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
}

function stamp() {
  return new Date().toISOString();
}

async function addEvent(
  sql: Sql,
  ownerId: string,
  patientId: string,
  actor: string,
  action: string,
  detail: string,
) {
  await sql`
    insert into events (owner_id, patient_id, actor, action, detail, created_at)
    values (${ownerId}, ${patientId}, ${actor}, ${action}, ${detail}, ${stamp()})
  `;
}

async function taskOnce(
  sql: Sql,
  ownerId: string,
  patientId: string,
  title: string,
  due: string,
  agent: string,
) {
  const id = crypto.randomUUID();
  const rows = await sql<{ id: string }>`
    insert into tasks (id, owner_id, patient_id, title, due, status, agent)
    select ${id}, ${ownerId}, ${patientId}, ${title}, ${due}, 'Pending', ${agent}
    where not exists (
      select 1 from tasks
      where owner_id = ${ownerId}
        and patient_id = ${patientId}
        and title = ${title}
        and status = 'Pending'
    )
    returning id
  `;
  return rows.length;
}

async function addMessage(
  sql: Sql,
  ownerId: string,
  patientId: string,
  body: string,
  channel = "App",
) {
  await sql`
    insert into messages (id, owner_id, patient_id, body, channel, created_at)
    values (${crypto.randomUUID()}, ${ownerId}, ${patientId}, ${body}, ${channel}, ${stamp()})
  `;
}

function pickKeywordIntent(text: string): Intent {
  const t = text.toLowerCase();
  if (/symptom|pain|dose|side effect|breath|dizz|fever/.test(t)) return "contact_team";
  if (/appointment|referral/.test(t)) return "appointments";
  if (/plan|task|follow.?up/.test(t)) return "plan";
  if (/medication|prescription/.test(t)) return "medication";
  if (/check.?in/.test(t)) return "checkin";
  return "contact_team";
}

export async function runCare(
  sql: Sql,
  input: { ownerId: string; patientId: string; trigger: string; text?: string },
) {
  const { ownerId, patientId, trigger } = input;
  const text = input.text ?? "";
  const runId = crypto.randomUUID();
  const now = Date.now();

  const lock = await sql<{ lock_owner: string }>`
    insert into agent_locks (patient_id, owner_id, lock_owner, expires)
    values (${patientId}, ${ownerId}, ${runId}, ${now + 120000})
    on conflict (patient_id) do update
      set lock_owner = excluded.lock_owner,
          expires = excluded.expires,
          owner_id = excluded.owner_id
      where agent_locks.expires < ${now}
    returning lock_owner
  `;
  if (lock[0]?.lock_owner !== runId) {
    throw new Error("A workflow is already running for this patient. Please wait.");
  }

  const status = modelStatus();
  const traces: AgentTrace[] = [];
  await sql`
    insert into agent_runs (id, owner_id, patient_id, trigger, status, mode, trace, summary, created_at)
    values (
      ${runId}, ${ownerId}, ${patientId}, ${trigger}, 'Running',
      ${status.configured ? "Model configured" : "Rules only"},
      '[]', '', ${stamp()}
    )
  `;

  try {
    const patients = await sql<{ risk: Risk; reason: string; diagnosis: string; medication: string }>`
      select risk, reason, diagnosis, medication from patients
      where id = ${patientId} and owner_id = ${ownerId}
    `;
    const patient = patients[0];
    if (!patient) throw new Error("Patient unavailable");

    // 1. Risk assessment — structured policy only, never an LLM.
    const riskStart = Date.now();
    traces.push({
      agent: "Risk assessment",
      status: "Rules",
      detail: `${patient.risk}: ${patient.reason}. ${
        patient.risk === "Urgent"
          ? "AI calls bypassed; human review takes priority."
          : "Structured risk rules remain authoritative."
      }`,
      ms: Date.now() - riskStart,
    });

    let reply = responseFor(patient.risk);
    let summary = "";

    if (patient.risk === "Urgent") {
      const start = Date.now();
      await taskOnce(sql, ownerId, patientId, "Clinician review required", day(), "Risk assessment");
      reply = responseFor("Urgent");
      await addMessage(sql, ownerId, patientId, reply);
      await addEvent(
        sql,
        ownerId,
        patientId,
        "Risk assessment agent",
        "Urgent handoff",
        "Human review required. No language model called.",
      );
      traces.push({
        agent: "Scheduling",
        status: "Paused",
        detail: "Routine scheduling paused while urgent review is open.",
        ms: Date.now() - start,
      });
      traces.push({
        agent: "Communication",
        status: "Safety template",
        detail: "Urgent handoff delivered without a model call.",
        ms: Date.now() - start,
      });
    } else {
      // 2. Scheduling
      const schedStart = Date.now();
      let created = 0;
      const definitions: [string, number][] =
        trigger === "intake"
          ? [
              ["Complete post-consultation check-in", 0],
              ["Confirm prescribed medication schedule", 1],
              ["Attend clinician follow-up", 7],
            ]
          : trigger === "checkin"
            ? [["Complete post-consultation check-in", patient.risk === "Watch" ? 1 : 3]]
            : [];
      for (const [title, offset] of definitions) {
        created += await taskOnce(sql, ownerId, patientId, title, day(offset), "Scheduling");
      }
      const overdue = await sql<{ n: number }>`
        select count(*)::int as n from tasks
        where owner_id = ${ownerId} and patient_id = ${patientId}
          and status = 'Pending' and due < ${day()}
      `;
      const overdueN = overdue[0]?.n ?? 0;
      if (overdueN) {
        created += await taskOnce(
          sql,
          ownerId,
          patientId,
          "Review overdue follow-ups with patient",
          day(),
          "Scheduling",
        );
      }
      if (patient.risk === "Watch") {
        created += await taskOnce(sql, ownerId, patientId, "Review patient concern", day(), "Scheduling");
      }
      await addEvent(
        sql,
        ownerId,
        patientId,
        "Scheduling agent",
        "Schedule reconciled",
        `${created} new tasks; ${overdueN} overdue tasks retained for review.`,
      );
      traces.push({
        agent: "Scheduling",
        status: "Completed",
        detail: `Queried care plan; created ${created} tasks without duplicating open tasks. Overdue appointments are referred for review, not silently moved.`,
        ms: Date.now() - schedStart,
      });

      // 3. Communication
      const commStart = Date.now();
      let intent: Intent = trigger === "chat" ? "contact_team" : "checkin";
      let mode = "Rules";
      let detail = "Bounded template selected.";
      if (trigger === "chat" && status.configured) {
        try {
          const result = await modelJSON(
            "You are a care coordination communication agent. Select exactly one intent: plan, appointments, medication, contact_team, checkin. Medical questions, new symptoms, or unclear messages MUST be contact_team. Do not answer medical questions. Return {\"intent\":\"...\"}.",
            { message: text },
          );
          const chosen = String(result.intent ?? "");
          if (!INTENTS.includes(chosen as Intent)) throw new Error("Invalid intent");
          intent = chosen as Intent;
          mode = "AI";
          detail =
            "Model selected an allowlisted read/coordination tool; response assembled from saved records.";
        } catch {
          mode = "Fallback";
          detail = "Model unavailable or invalid output; message routed to care team.";
          intent = "contact_team";
        }
      } else if (trigger === "chat") {
        intent = pickKeywordIntent(text);
        detail = "AI not connected. Keyword routing to bounded tools.";
      }

      if (trigger === "intake") {
        reply =
          "Your care plan is ready. Please complete your first check-in and review your follow-up tasks.";
      } else if (trigger === "chat") {
        if (intent === "plan") {
          const open = await sql<{ title: string; due: string }>`
            select title, due from tasks
            where owner_id = ${ownerId} and patient_id = ${patientId} and status = 'Pending'
            order by due limit 8
          `;
          reply = open.length
            ? "Your open steps: " + open.map((t) => `${t.title} (${t.due})`).join("; ")
            : "You have no open follow-up tasks.";
        } else if (intent === "appointments") {
          const refs = await sql<{ provider: string; date: string; status: string }>`
            select provider, date, status from referrals
            where owner_id = ${ownerId} and patient_id = ${patientId}
            order by date limit 8
          `;
          reply = refs.length
            ? "Your recorded referrals: " +
              refs.map((r) => `${r.provider}: ${r.date}, ${r.status}`).join("; ")
            : "No referrals are recorded. Ask your care team about scheduling.";
        } else if (intent === "medication") {
          reply =
            "Recorded clinician instructions: " +
            patient.medication +
            " For changes or questions about treatment, contact your clinician.";
        } else if (intent === "checkin") {
          reply =
            "Please complete the structured check-in form. It records symptom severity, medication adherence and reported warning symptoms.";
        } else {
          await taskOnce(sql, ownerId, patientId, "Review patient message", day(), "Communication");
          reply =
            "Your message is saved for your care team. I cannot diagnose symptoms or change treatment. Please also complete the structured check-in; if you need urgent help, contact local emergency services.";
        }
      }

      if (["chat", "checkin", "intake"].includes(trigger)) {
        await addMessage(sql, ownerId, patientId, reply);
        await addEvent(
          sql,
          ownerId,
          patientId,
          "Communication agent",
          "Bounded response delivered",
          `${intent} tool · ${mode}`,
        );
      }
      traces.push({
        agent: "Communication",
        status: mode,
        detail: `${detail} Tool: ${intent}`,
        ms: Date.now() - commStart,
      });
    }

    // 4. Documentation — factual summary from saved records.
    const docStart = Date.now();
    const counts = await sql<{ checkins: number; tasks: number; referrals: number }>`
      select
        (select count(*)::int from checkins where owner_id = ${ownerId} and patient_id = ${patientId}) as checkins,
        (select count(*)::int from tasks where owner_id = ${ownerId} and patient_id = ${patientId} and status = 'Pending') as tasks,
        (select count(*)::int from referrals where owner_id = ${ownerId} and patient_id = ${patientId}) as referrals
    `;
    const c = counts[0] ?? { checkins: 0, tasks: 0, referrals: 0 };
    summary = `Care pathway: ${patient.diagnosis}. Current risk: ${patient.risk}. Reason: ${patient.reason}. ${c.checkins} check-ins, ${c.tasks} open tasks, ${c.referrals} referrals. Latest workflow: ${trigger}.`;
    await addEvent(
      sql,
      ownerId,
      patientId,
      "Documentation agent",
      "Coordination summary generated",
      summary,
    );
    traces.push({
      agent: "Documentation",
      status: "Completed",
      detail: "Queried saved records and generated a factual, timestamped summary.",
      ms: Date.now() - docStart,
    });

    const mode = traces.some((t) => t.status === "AI")
      ? "AI used"
      : traces.some((t) => t.status === "Fallback")
        ? "Model fallback"
        : "Rules only";
    await sql`
      update agent_runs
      set status = 'Completed', mode = ${mode}, trace = ${JSON.stringify(traces)}, summary = ${summary}
      where id = ${runId} and owner_id = ${ownerId}
    `;
    return { id: runId, reply, summary };
  } catch (error) {
    traces.push({
      agent: "Orchestrator",
      status: "Failed",
      detail:
        "Workflow did not finish. Saved clinical updates are retained; a clinician can retry.",
      ms: 0,
    });
    await sql`
      update agent_runs
      set status = 'Failed', trace = ${JSON.stringify(traces)}
      where id = ${runId} and owner_id = ${ownerId}
    `;
    throw error;
  } finally {
    await sql`
      delete from agent_locks
      where patient_id = ${patientId} and lock_owner = ${runId}
    `;
  }
}
