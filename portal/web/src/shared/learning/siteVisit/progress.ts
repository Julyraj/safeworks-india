import type { Entry } from "../journal";
import { questionStages, type QuestionStage } from "./model";

export function lastChoice(notes: Entry[], stage: QuestionStage) {
  return [...notes].reverse().find(note => note.stage === stage && note.choice != null);
}

export function progress(notes: Entry[]) {
  const answers = notes.filter(note => note.choice != null);
  const read = notes.some(note => note.stage === "read");
  const demonstrated = questionStages.every(stage => lastChoice(answers, stage)?.choice === 0);
  return { read, practised: answers.length > 0, demonstrated };
}

export function visitReview(notes: Entry[]): Date | null {
  const answers = notes.filter(note => note.choice != null);
  if (!answers.length) return null;
  const last = answers[answers.length - 1];
  const successfulDays = new Set<string>();
  for (const answer of answers) {
    if (answer.choice !== 0) successfulDays.clear();
    else if (answer.stage === "transfer") successfulDays.add(new Date(answer.createdAt).toLocaleDateString("en-IN"));
  }
  const days = progress(answers).demonstrated ? [1,3,7,14,30][Math.min(4, successfulDays.size)] : 1;
  const due = new Date(last.createdAt);
  due.setDate(due.getDate() + days);
  return due;
}

export function entriesByTopic(entries: Entry[]) {
  const grouped = new Map<string, Entry[]>();
  for (const entry of entries) {
    const existing = grouped.get(entry.topic);
    if (existing) existing.push(entry);
    else grouped.set(entry.topic, [entry]);
  }
  return grouped;
}
