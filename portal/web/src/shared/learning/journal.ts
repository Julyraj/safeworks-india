import { useCallback, useEffect, useState } from "react";
import { serverBase, type Api } from "../api";
import { course } from "./course";
import { visitLessons } from "./siteVisit/catalogue";
import { recordTopic, visitTopic, type QuestionStage } from "./siteVisit/model";
import { recordTemplates } from "./siteVisit/records";
import { mathExercises } from "./siteVisit/officerMath";
import { seniorCases } from "./siteVisit/officerSenior";
import { visitReview } from "./siteVisit/progress";

export type Stage = "attempt" | "review" | "portfolio" | "evidence" | "defence" | "read" | "record" | "measurement" | "calculation" | "brief" | QuestionStage;
export type Assessment = "practise" | "revisit";
export type Submission = { id: string; topic: string; stage: Stage; body: string; assessment: Assessment | null; choice?: number | null; passed?: boolean | null };
export type Entry = Submission & { createdAt: string; earlierCourse?: boolean };
export const stageName: Record<Stage, string> = { attempt: "First decision or revision", review: "Reflection", portfolio: "Portfolio", evidence: "Evidence review", defence: "Decision defence", read: "Read the lesson", recognition: "Recognition question", decision: "Decision question", transfer: "Changed scenario", record: "Fictional practice record", measurement:"Missing measurement evidence", calculation:"Calculation attempt", brief:"Written management recommendation" };

export function readLocal<T>(key: string, fallback: T): T {
  try { return JSON.parse(sessionStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; }
}
export function writeLocal(key: string, value: unknown) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
export function nextReview(entries: Entry[], topic: string): Date | null {
  const work = entries.filter(e => e.topic === topic && e.stage !== "portfolio");
  if (!work.length) return null;
  let level = 0;
  for (const e of work.filter(e => e.stage === "review")) level = e.assessment === "practise" ? 0 : Math.min(4, level + 1);
  const due = new Date(work[work.length - 1].createdAt);
  due.setDate(due.getDate() + [1, 3, 7, 14, 30][level]);
  return due;
}
export function checkpoint(entries: Entry[]) {
  const topics = [...course, ...visitLessons.map(l => ({ id: visitTopic(l.id), title: l.title })),
    ...recordTemplates.map(t => ({ id: recordTopic(t.id), title: t.title })),
    ...mathExercises.flatMap(m => m.variants.map((_,i) => ({id:"calc-"+m.id+"-"+(i+1),title:m.title+" · case "+(i+1)}))),
    ...seniorCases.map(c => ({id:"brief-"+c.id,title:c.title}))];
  const sections = topics.map(c => {
    const work = entries.filter(e => e.topic === c.id);
    if (!work.length) return "";
    const due = c.id.startsWith("visit-") ? visitReview(work) : course.some(original=>original.id===c.id) ? nextReview(entries,c.id) : null;
    const notes = work.map(e => `${new Date(e.createdAt).toLocaleDateString("en-IN")} · ${stageName[e.stage]}\n${e.body}${e.assessment ? "\nSelf-review: " + (e.assessment === "practise" ? "Practise again" : "Revisit later") : ""}`).join("\n\n");
    return `${c.title}\n${notes}\n${due ? "Next review · " + due.toLocaleDateString("en-IN") + "\n" : ""}Field sign-offs appear separately in My Progress.`;
  }).filter(Boolean);
  return ["SafeWorks learning checkpoint", "Classroom and simulated evidence", ...sections,
    "Tutor continuation: Ask one question at a time. Assess the reasoning in my latest answer, correct any unsafe decision immediately and give me a fresh case. Keep supervised field competence separate."].join("\n\n");
}

export function useJournal(api: Api, userId: string) {
  const prefix = `sw.learning.v1.${encodeURIComponent(serverBase() || location.origin)}.${userId}.`;
  const [entries, setEntries] = useState<Entry[]>([]);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const combine = useCallback((current: Entry[], incoming: Entry[]) => {
    const all = new Map(current.map(e => [e.id, e]));
    for (const item of incoming) all.set(item.id, item);
    return [...all.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  }, []);
  useEffect(() => {
    let active = true;
    function load() {
      api.get<Entry[]>("/learning/journal").then(rows => {
        if (active) { setEntries(old => combine(old, rows)); setMessage(""); }
      }).catch(() => { if (active) setMessage("Your saved journal could not refresh. You can keep a draft in this tab and save it when connected."); })
        .finally(() => { if (active) setReady(true); });
    }
    load();
    window.addEventListener("online", load);
    window.addEventListener("focus", load);
    return () => { active = false; window.removeEventListener("online", load); window.removeEventListener("focus", load); };
  }, [api, combine, refresh]);
  async function save(entry: Submission) {
    const stored = await api.post<Entry>("/learning/journal", entry);
    setEntries(old => combine(old, [stored])); setMessage("");
  }
  return { prefix, entries, message, ready, save, retry: () => setRefresh(n => n + 1) };
}
