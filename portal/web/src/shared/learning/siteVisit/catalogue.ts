import { lessons } from "../course";
import { advancedLessons } from "./advanced";
import { foundations } from "./foundations";
import { plantLessons } from "./plantLessons";
import { siteLessons } from "./siteLessons";
import { groups, type VisitLesson } from "./model";

export const visitLessons = [...foundations, ...siteLessons, ...plantLessons, ...advancedLessons];
export const byId = new Map(visitLessons.map(lesson => [lesson.id, lesson]));

export const stops = [
  ["entry", "Gate and induction"], ["vehicles", "Pedestrian route"],
  ["conveyor", "Workshop"], ["scaffold", "Scaffold"], ["trench", "Excavation"],
  ["transformer", "Electrical room"], ["diesel", "Diesel storage"],
  ["stp", "Treatment plant"], ["exits", "Emergency exit and assembly point"],
] as const;

const aliases: Record<string, string[]> = {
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
