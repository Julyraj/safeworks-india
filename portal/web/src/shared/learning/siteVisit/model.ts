export type Answer = [text: string, feedback: string];
export type Question = { prompt: string; options: [Answer, Answer, Answer] };

export function quiz(prompt: string, correct: Answer, alternativeA: Answer, alternativeB: Answer): Question {
  return { prompt, options: [correct, alternativeA, alternativeB] };
}

export const groups = {
  Basics: "First-day basics",
  A: "Entry, buildings and access",
  B: "Height and scaffolds",
  C: "Construction and trenches",
  D: "Machines, tools and stored energy",
  E: "Electricity and transformers",
  F: "Vehicles and lifting",
  G: "Chemicals, fuel and gases",
  H: "Fire and emergencies",
  I: "Health, noise and lighting",
  J: "Water, waste and the environment",
  K: "Permits, inspections and reporting",
  L: "Handover, contractors and changing work",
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
