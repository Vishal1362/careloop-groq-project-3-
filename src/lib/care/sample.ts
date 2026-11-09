export type SamplePatient = {
  slug: string;
  name: string;
  age: number;
  diagnosis: string;
  medication: string;
  clinician: string;
  risk: "Routine" | "Watch" | "Urgent";
  reason: string;
  checkin?: {
    severity: number;
    adherence: "Taken" | "Missed" | "Not prescribed";
    redFlag: "None" | "Difficulty breathing" | "Chest pain" | "Fainting";
    note: string;
  };
  referral?: {
    provider: string;
    reason: string;
    dateOffset: number;
  };
};

export const SAMPLE_PATIENTS: SamplePatient[] = [
  {
    slug: "ananya",
    name: "Ananya Shah",
    age: 34,
    diagnosis: "Post-consultation recovery",
    medication: "Follow the recorded clinician prescription twice daily after meals.",
    clinician: "Dr. Meera Joshi",
    risk: "Routine",
    reason: "Awaiting first check-in",
  },
  {
    slug: "rajesh",
    name: "Rajesh Mehta",
    age: 58,
    diagnosis: "Hypertension follow-up",
    medication: "Continue existing clinician-prescribed schedule. Do not skip morning dose.",
    clinician: "Dr. Arjun Rao",
    risk: "Watch",
    reason: "Patient reported a missed dose",
    checkin: {
      severity: 3,
      adherence: "Missed",
      redFlag: "None",
      note: "Forgot the morning reminder.",
    },
  },
  {
    slug: "fatima",
    name: "Fatima Khan",
    age: 46,
    diagnosis: "Respiratory follow-up",
    medication: "Follow existing discharge inhaler instructions. Rest and hydrate.",
    clinician: "Dr. Meera Joshi",
    risk: "Urgent",
    reason: "Patient reported: Difficulty breathing",
    checkin: {
      severity: 8,
      adherence: "Taken",
      redFlag: "Difficulty breathing",
      note: "Sample escalation for review.",
    },
  },
  {
    slug: "vikram",
    name: "Vikram Nair",
    age: 29,
    diagnosis: "Physiotherapy follow-up",
    medication: "No medication recorded. Complete prescribed mobility exercises.",
    clinician: "Dr. Arjun Rao",
    risk: "Routine",
    reason: "Awaiting first check-in",
    referral: {
      provider: "Physiotherapy",
      reason: "Follow-up rehabilitation appointment",
      dateOffset: 5,
    },
  },
];
