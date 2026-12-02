import type { Api } from "../../api";
import { FieldEvidence, useFieldEvidence } from "./FieldEvidence";
import { mathExercises } from "./officerMath";
import { seniorCases } from "./officerSenior";
import { useMemo } from "react";
import { stageName, type Entry } from "../journal";
import { course } from "../course";
import { visitLessons } from "./catalogue";
import { recordTopic, visitTopic } from "./model";
import { entriesByTopic, progress, visitReview } from "./progress";
import { recordTemplates } from "./records";
import type { OpenView } from "./Visit";

export function ProgressSummary({api,entries,open}: {api:Api;entries:Entry[]; open:OpenView}) {
  const field=useFieldEvidence(api);
  const all=useMemo(()=>entriesByTopic(entries),[entries]);
  const practicedElsewhere=new Set(seniorCases.filter(c=>all.has("brief-"+c.id)).map(c=>c.id));
  for(const ex of mathExercises){
    if(ex.variants.some((_,i)=>all.has("calc-"+ex.id+"-"+(i+1))))practicedElsewhere.add(ex.topic);
  }
  const rows=visitLessons.map(lesson=>{
    const notes=all.get(visitTopic(lesson.id)) ?? [];
    const achievement=progress(notes);
    return {lesson,notes,...achievement,practised:achievement.practised||practicedElsewhere.has(lesson.id),due:visitReview(notes)};
  }).filter(r=>r.notes.length||r.practised);
  const metrics=[["Read",rows.filter(r=>r.read).length],["Practised",rows.filter(r=>r.practised).length],
    ["Demonstrated in a Scenario",rows.filter(r=>r.demonstrated).length],["Supervised Field Sign-off",field.data ? new Set(field.data.own.map(r=>r.topic)).size : "—"]];
  const due=rows.filter(row=>row.due && row.due<=new Date());
  const records=recordTemplates.filter(t=>all.has(recordTopic(t.id)));
  const writing=seniorCases.filter(l=>all.has("brief-"+l.id));
  const maths=mathExercises.filter(m=>m.variants.some((_,i)=>all.has("calc-"+m.id+"-"+(i+1))));
  const missed=rows.filter(r=>["recognition","decision","transfer","measurement"].some(stage=>{
    const last=r.notes.filter(n=>n.stage===stage).at(-1);
    return last && (last.passed===false || (last.choice!=null&&last.choice!==0));
  }));
  const missedMath=maths.filter(m=>m.variants.some((_,i)=>all.get("calc-"+m.id+"-"+(i+1))?.at(-1)?.passed===false));
  return <section><h2>My Progress</h2><p>Mark a lesson as read after the example. Answer a question to record practice. To demonstrate a topic in simulation, answer its recognition, decision and changed-scenario questions correctly. The light and noise lessons also ask you to identify missing measurement evidence.</p>
    <dl className="visit-metrics">{metrics.map(([title,count])=><div key={title}><dt>{title}</dt><dd>{count}</dd></div>)}</dl>
    {Boolean(missed.length||missedMath.length)&&<section className="learn-panel"><h3>Mistakes to revisit</h3>
    {missed.map(r=><button key={r.lesson.id} className="btn sm" onClick={()=>open("lesson",r.lesson.id)}>{r.lesson.title}</button>)}
    {missedMath.map(m=><button key={m.id} className="btn sm" onClick={()=>open("math",m.id)}>{m.title}</button>)}</section>}
    {due.length>0 && <section className="learn-panel"><h3>Ready to revisit</h3>{due.map(r=><button className="btn sm" key={r.lesson.id} onClick={()=>open("lesson",r.lesson.id)}>{r.lesson.title}</button>)}</section>}
    {rows.length>0 ? <><h3>Site visit lessons</h3>{rows.map(r=><details key={r.lesson.id} className="learn-record visit-progress-row"><summary>{r.lesson.title}
      <small>{[r.read && "Read",r.practised && "Practised",r.demonstrated && "Demonstrated in a scenario"].filter(Boolean).join(" · ")}</small></summary>
      {r.due && <p>Next review · {r.due.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</p>}
      {r.notes.map(note=><div className="learn-note" key={note.id}><strong>{stageName[note.stage]}</strong> <small>{new Date(note.createdAt).toLocaleDateString("en-IN")}</small><p>{note.body}</p></div>)}
      <button className="btn" onClick={()=>open("lesson",r.lesson.id)}>Resume lesson</button></details>)}</> :
      <p><button className="btn" onClick={()=>open("lesson","safety")}>Start · What is safety?</button></p>}
    {records.length>0 && <><h3>Written practice records</h3><ul>{records.map(r=><li key={r.id}><button className="visit-link" onClick={()=>open("records",r.id)}>{r.title} ({all.get(recordTopic(r.id))!.length})</button></li>)}</ul></>}
    {maths.length>0&&<section><h3>Calculations</h3><ul>{maths.map(m=><li key={m.id}><button className="visit-link" onClick={()=>open("math",m.id)}>{m.title}</button> · {m.variants.filter((_,i)=>all.get("calc-"+m.id+"-"+(i+1))?.at(-1)?.passed).length} of {m.variants.length} cases passed</li>)}</ul></section>}
    {writing.length>0&&<section><h3>Written recommendations</h3><ul>{writing.map(c=><li key={c.id}><button className="visit-link" onClick={()=>open("senior",c.id)}>{c.title}</button> · {all.get("brief-"+c.id)!.length} saved</li>)}</ul></section>}
    <FieldEvidence api={api} field={field}/>
    <h3>Original course journal</h3><p>{course.filter(c=>all.has(c.id)).length} of {course.length} original cases have saved entries. Open your journal to review original answers or download a checkpoint for the whole course.</p>
    <button className="btn" onClick={()=>open("journal")}>My journal</button>
  </section>;
}
