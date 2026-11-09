import type { Adherence, RedFlag, Risk } from "./types";

/** Academic demonstration policy v1. Not NEWS2 and not clinically validated. */
export function assess(
  severity: number,
  adherence: Adherence,
  redFlag: RedFlag,
): { risk: Risk; reason: string } {
  if (redFlag !== "None" || severity >= 8) {
    return {
      risk: "Urgent",
      reason:
        redFlag !== "None"
          ? `Patient reported: ${redFlag}`
          : "Reported symptom severity is 8 or higher",
    };
  }
  if (severity >= 4 || adherence === "Missed") {
    return {
      risk: "Watch",
      reason:
        severity >= 4
          ? "Reported symptom severity is 4–7"
          : "Patient reported a missed dose",
    };
  }
  return { risk: "Routine", reason: "No demonstration escalation rule triggered" };
}

export function responseFor(risk: Risk | string) {
  if (risk === "Urgent") {
    return "Your response has been flagged for clinician review. This demonstration does not contact emergency services. If you need urgent help, contact local emergency services.";
  }
  if (risk === "Watch") {
    return "Thank you for checking in. Your care team can review your reported concern. Follow your existing clinician instructions; this assistant cannot change your treatment.";
  }
  return "Thank you for checking in. Your update is recorded. You can view your follow-up tasks below.";
}
