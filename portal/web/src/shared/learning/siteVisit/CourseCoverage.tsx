import { originalIds } from "./catalogue";
import { subjects } from "./coverage";
import { fieldSubjects } from "./officerField";
import { plantSubjects } from "./officerPlant";
import { seniorCases, seniorSubjects } from "./officerSenior";
import { mathExercises } from "./officerMath";
import { roleLevel, type Module } from "./pathways";
import { reviewLabel, rulesFor } from "./RuleBook";
import type { VisitLesson } from "./model";
import type { OpenView } from "./Visit";

// Scope of the recorded 2 December 2026 acceptance run. New lessons start as untested.
const browserCases = new Set([
  "safety", "risk-basics", "acts", "events", "reporting", "permits",
  "tools", "controls", "danger", "permit-families", "inspection-closure", "handover",
  "change-review", "audit-review", "entry", "walkways", "storage-edges", "exits",
  "height", "scaffold", "elevated-access", "trench", "temporary-works", "conveyor",
  "guards-tools", "electrical-supplies", "transformer", "overhead-services", "vehicles", "loading-bays",
  "lifting-loads", "chemicals", "diesel", "petrol", "cylinders", "fire",
  "alarm-assembly", "casualty-rescue", "light", "noise", "heat", "dust-fumes",
  "handling-vibration", "shift-fatigue", "stp", "etp", "treatment-readings", "drains-waste",
  "community-air", "trees", "advanced-foundations", "advanced-risk-design", "advanced-operations", "advanced-permits",
  "advanced-process", "advanced-fire", "advanced-health", "advanced-investigation", "advanced-environment", "advanced-standards",
  "advanced-esg", "advanced-leadership", "gate-arrival", "canteen", "welfare-housing", "solar-roof",
  "suspended-access", "demolition-survey", "concrete-pump", "robots", "electrical-faults", "static-lightning",
  "sling", "crane-chart", "battery", "warehouse-rack", "ammonia", "cryogenics",
  "laboratory", "gas-yard", "gas-test", "entry-rescue", "fire-approval", "radiography",
  "optical-fields", "medical-check", "clinic-waste", "respectful-work", "cold-ergonomics", "water-health",
  "waste-streams", "online-monitoring", "simops", "event-classification", "contractors", "restart-handover",
  "process-barriers", "integrity-startup", "investigation-lead", "statutory", "consent-expansion", "esg-assurance",
  "rate-decision", "competence-coaching", "iso-audit", "executive-decision", "digital-assurance", "rate-maths",
  "fall-lift-maths", "exposure-maths", "resource-maths",
]);
export function CourseCoverage({items,open}:{items:VisitLesson[];open:OpenView}) {
  return <div className="visit-table-wrap" tabIndex={0} role="region" aria-label="Topic coverage table"><table className="visit-table">
    <caption>Course coverage and review register</caption><thead><tr>{["Module and topic ID","Lesson title","Original one-line preserved","Expanded example","Recognition check","Decision exercise","Rule and source review","Role level","Browser test status","Outstanding gap"].map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead>
    <tbody>{items.map(l=>{
      const refs=rulesFor(l.rule), senior=seniorCases.find(c=>c.id===l.id), maths=mathExercises.filter(m=>m.topic===l.id);
      const pending=refs.filter(r=>r.status==="Site-specific review");
      return <tr key={l.id}><th scope="row">{l.group} · {l.id}</th><td><button className="visit-link" onClick={()=>open("lesson",l.id)}>{l.title}</button>
      <small>{fieldSubjects[l.id]??plantSubjects[l.id]??seniorSubjects[l.id]??subjects[l.id]??l.summary}</small></td>
      <td>{originalIds.has(l.id)?"Yes":"New lesson"}</td><td><details><summary>Complete</summary>{l.example}</details></td>
      <td>{l.recognition.prompt}</td><td>{l.decision.prompt}<details><summary>Changed conditions</summary>{l.transfer.prompt}</details></td>
      <td>{refs.map(r=><p key={r.id}><a href={r.url} target="_blank" rel="noreferrer">{r.title}</a><small>{reviewLabel(r)} · {r.checked}</small></p>)}
        {senior&&<a href={senior.url} target="_blank" rel="noreferrer">{senior.source}</a>}
        {maths.length>0&&<button className="visit-link" onClick={()=>open("math",maths[0].id)}>Frameworks and worked methods</button>}
        {!refs.length&&!senior&&!maths.length&&"Qualitative case. Confirm the local procedure."}</td><td>{roleLevel(l.group as Module)}</td>
      <td>{browserCases.has(l.id)?"All three questions checked on desktop and 375 × 812 phone":"Individual browser scenario not run"}</td>
      <td>{pending.length?pending.map(r=>r.obtain).join(" "):senior?"Site specialist or legal review before workplace use.":maths.length?"Verify equipment data and adopted framework for real work.":"Site procedure and local observations required for field assessment."}</td></tr>;
    })}</tbody></table></div>;
}
