export type Answer = [text: string, feedback: string];
export type Question = { prompt: string; options: [Answer, Answer, Answer] };

export function quiz(prompt: string, correct: Answer, alternativeA: Answer, alternativeB: Answer): Question {
  return { prompt, options: [correct, alternativeA, alternativeB] };
}

export const groups = {
  Basics: "First-day basics",
  A: "Site entry, buildings, housekeeping and welfare",
  B: "Work at height, scaffolds and access equipment",
  C: "Construction, excavations and demolition",
  D: "Machinery, robotics, tools and stored energy",
  E: "Electrical safety, transformers, static and lightning",
  F: "Vehicles, lifting, rigging and warehouses",
  G: "Chemicals, fuels, gas yards, cryogenics and laboratories",
  H: "Confined spaces and atmospheric hazards",
  I: "Fire engineering, life safety and emergencies",
  J: "Occupational health, hygiene, noise, light and radiation",
  K: "Treatment plants, waste and environmental field controls",
  L: "Permits, inspections, investigations and reporting",
  M: "Operational continuity and contractors",
  N: "Process safety, functional safety and asset integrity",
  O: "Investigation, human factors and organisational learning",
  P: "Indian statutory duties and regulatory response",
  Q: "Environmental law, permits, ESG and sustainability",
  R: "Safety mathematics and engineering calculations",
  S: "Training, communication and safety culture",
  T: "Integrated management systems and executive EHS leadership",
  Advanced: "Advanced safety engineering",
} as const;

export type VisitLesson = {
  id: string; group: keyof typeof groups; title: string; summary: string; tags: string;
  meaning: string; example: string; harm: string; act: string; condition: string; cause: string;
  before: string; during: string; change: string; authority: string; report: string; verify: string;
  rule: string; recognition: Question; decision: Question; transfer: Question;
};

export const questionStages = ["recognition", "decision", "transfer"] as const;
export type QuestionStage = typeof questionStages[number];
export const questionNames: Record<QuestionStage, string> = {
  recognition: "Recognise the hazard", decision: "Make a decision", transfer: "Try a different scenario",
};

export function answerOrder(key: string) {
  // Keep each question's choices in the same order on a retry or a new device.
  const orders = [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]];
  let hash = 0;
  for (const character of key) hash = (Math.imul(hash, 31) + character.charCodeAt(0)) >>> 0;
  return orders[hash % orders.length];
}

export function visitTopic(id: string) { return "visit-" + id; }
export function recordTopic(id: string) { return "record-" + id; }
