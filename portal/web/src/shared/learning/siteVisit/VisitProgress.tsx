import { useMemo } from "react";
import { stageName, type Entry } from "../journal";
import { course } from "../course";
import { visitLessons } from "./catalogue";
import { recordTopic, visitTopic } from "./model";
import { entriesByTopic, progress, visitReview } from "./progress";
import { recordTemplates } from "./records";
import type { OpenView } from "./Visit";

export function ProgressSummary({entries,open}: {entries:Entry[]; open:OpenView}) {
  const all=useMemo(()=>entriesByTopic(entries),[entries]);
  const rows=visitLessons.map(lesson=>{
    const notes=all.get(visitTopic(lesson.id)) ?? [];
    return {lesson,notes,...progress(notes),due:visitReview(notes)};
  }).filter(r=>r.notes.length);
  const metrics=[["Read",rows.filter(r=>r.read).length],["Practised",rows.filter(r=>r.practised).length],
    ["Demonstrated in a scenario",rows.filter(r=>r.demonstrated).length]];
  const due=rows.filter(row=>row.due && row.due<=new Date());
  const records=recordTemplates.filter(t=>all.has(recordTopic(t.id)));
  return <section><h2>My Progress</h2><p>Mark a lesson as read after the example. Answer a question to record practice. To demonstrate a topic in simulation, answer its recognition, decision and changed-scenario questions correctly.</p>
    <dl className="visit-metrics">{metrics.map(([title,count])=><div key={title}><dt>{title}</dt><dd>{count}</dd></div>)}</dl>
    <p className="visit-note">Supervised field sign-off requires a competent person to observe the task. This course records classroom and simulated work.</p>
    {due.length>0 && <section className="learn-panel"><h3>Ready to revisit</h3>{due.map(r=><button className="btn sm" key={r.lesson.id} onClick={()=>open("lesson",r.lesson.id)}>{r.lesson.title}</button>)}</section>}
    {rows.length>0 ? <><h3>Site visit lessons</h3>{rows.map(r=><details key={r.lesson.id} className="learn-record visit-progress-row"><summary>{r.lesson.title}
      <small>{[r.read && "Read",r.practised && "Practised",r.demonstrated && "Demonstrated in a scenario"].filter(Boolean).join(" · ")}</small></summary>
      {r.due && <p>Next review · {r.due.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</p>}
      {r.notes.map(note=><div className="learn-note" key={note.id}><strong>{stageName[note.stage]}</strong> <small>{new Date(note.createdAt).toLocaleDateString("en-IN")}</small><p>{note.body}</p></div>)}
      <button className="btn" onClick={()=>open("lesson",r.lesson.id)}>Resume lesson</button></details>)}</> :
      <p><button className="btn" onClick={()=>open("lesson","safety")}>Start · What is safety?</button></p>}
    {records.length>0 && <><h3>Written practice records</h3><ul>{records.map(r=><li key={r.id}><button className="visit-link" onClick={()=>open("records",r.id)}>{r.title} ({all.get(recordTopic(r.id))!.length})</button></li>)}</ul></>}
    <h3>Original course journal</h3><p>{course.filter(c=>all.has(c.id)).length} of {course.length} original cases have saved entries. Open your journal to review original answers or download a checkpoint for the whole course.</p>
    <button className="btn" onClick={()=>open("journal")}>My journal</button>
  </section>;
}
