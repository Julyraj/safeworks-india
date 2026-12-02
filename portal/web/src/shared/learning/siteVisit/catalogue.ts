import { lessons } from "../course";
import { advancedLessons } from "./advanced";
import { foundations } from "./foundations";
import { plantLessons } from "./plantLessons";
import { siteLessons } from "./siteLessons";
import { groups, type VisitLesson } from "./model";

import { officerField } from "./officerField";
import { officerPlant } from "./officerPlant";
import { officerSenior } from "./officerSenior";
import { officerMath } from "./officerMath";
import { gate, type Module } from "./pathways";

const legacy = [...foundations, ...siteLessons, ...plantLessons, ...advancedLessons];
export const originalIds = new Set(legacy.map(l => l.id));
const priorGroups: Record<string,Module> = { H:"I", I:"J", J:"K", K:"L", L:"M" };
const advancedGroups: Record<string,Module> = {
  foundations:"O", "risk-design":"N", operations:"M", permits:"L", process:"N", fire:"I",
  health:"J", investigation:"O", environment:"Q", standards:"T", esg:"Q", leadership:"T",
};
export const visitLessons: VisitLesson[] = [
  ...legacy.map(l => ({...l, group: l.group === "Advanced" ? advancedGroups[l.id.slice(9)] :
    l.id === "audit-review" ? "T" as const : priorGroups[l.group] ?? l.group})),
  gate, ...officerField, ...officerPlant, ...officerSenior, ...officerMath,
];
export const byId = new Map(visitLessons.map(lesson => [lesson.id, lesson]));

export const stops = [
  ["gate-arrival", "Security gate"], ["entry", "Induction room"], ["vehicles", "Pedestrian route"],
  ["conveyor", "Workshop"], ["scaffold", "Scaffold"], ["trench", "Excavation after rain"],
  ["transformer", "Electrical substation"], ["diesel", "Fuel yard"], ["battery", "Battery-charging bay"],
  ["loading-bays", "Warehouse dock"], ["canteen", "Canteen"], ["medical-check", "Occupational health centre"],
  ["stp", "Treatment plant"], ["exits", "Exit route and assembly point"],
] as const;

const aliases: Record<string, string[]> = {
  "floor opening": ["height"], "floor hole":["height"], "petrol storage":["petrol"], "gas test":["gas-test"],
  sling:["sling"], "x-ray":["radiography"], "x ray":["radiography"], "medical check":["medical-check"],
  battery:["battery"], ammonia:["ammonia"], canteen:["canteen"], "fire noc":["fire-approval"], oshwc:["statutory"],
  "fire approval":["fire-approval"], "stp/etp":["stp","etp","treatment-readings"],
  sound: ["noise"], noise: ["noise"], light: ["light"], lux: ["light"],
  "roof hole": ["height"], "safety belt": ["height"], harness: ["height"],
  scaffold: ["scaffold"], trench: ["trench"], "diesel tank": ["diesel"], transformer: ["transformer"],
  forklift: ["vehicles"], stp: ["stp"], etp: ["etp"], sewage: ["stp"], effluent: ["etp"],
  "unsafe act": ["acts"], "unsafe condition": ["acts"], "fire exit": ["exits"], "emergency exit": ["exits"],
};
export function searchLessons(query: string, group = "") {
  const phrase = query.trim().toLowerCase();
  const words = phrase.split(/\s+/).filter(Boolean);
  const matches = visitLessons.filter(lesson => !group || lesson.group === group);
  if (!words.length) return matches;
  const priority = aliases[phrase] ?? [];
  function score(lesson: VisitLesson) {
    if (priority.includes(lesson.id)) return 4;
    const title = lesson.title.toLowerCase(), tags = lesson.tags.toLowerCase();
    if (title.includes(phrase)) return 3;
    if (tags.includes(phrase)) return 2;
    const text = [title, tags, lesson.summary, lesson.example, groups[lesson.group]].join(" ").toLowerCase();
    return words.every(word => text.includes(word)) ? 1 : 0;
  }
  return matches.map(lesson => ({ lesson, weight: score(lesson) })).filter(r => r.weight > 0)
    .sort((a,b) => b.weight - a.weight).map(r => r.lesson);
}
export function originalLesson(id: string) {
  return id.startsWith("advanced-") ? lessons.find(lesson => lesson.id === id.slice(9)) : undefined;
}
