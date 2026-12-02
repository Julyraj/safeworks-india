import { useMemo, useState } from "react";
import type { Entry } from "../journal";
import { byId, originalLesson, searchLessons, stops, visitLessons } from "./catalogue";
import { subjects } from "./coverage";
import { LearnExample, PracticeChecks, type Save } from "./Lesson";
import { groups, visitTopic, type VisitLesson } from "./model";
import { entriesByTopic, visitReview } from "./progress";
import { ProgressSummary } from "./VisitProgress";
import { Records } from "./RecordExercises";
import { recordTemplates } from "./records";
import { RuleBook, rulesFor } from "./RuleBook";

export type OpenView = (view:string,id?:string)=>void;
type Props = {view:string; topic:string; entries:Entry[]; prefix:string; save:Save; open:OpenView; query:string; setQuery:(value:string)=>void};
export const newViews = ["first","topics","lesson","rules","progress","coverage","records"];
const basics = ["safety","risk-basics","acts","events","reporting","permits","tools","controls","danger"];
function TopicList({items,open}: {items:VisitLesson[];open:OpenView}) {
  return <ul className="visit-results">{items.map(l=><li key={l.id}><button className="visit-item" onClick={()=>open("lesson",l.id)}>
    <strong>{l.title}</strong><span>{l.summary}</span></button></li>)}</ul>;
}
function TopicSearch({query,setQuery,group,setGroup}: {query:string;setQuery:(s:string)=>void;group:string;setGroup:(s:string)=>void}) {
  return <div className="visit-filters"><label>Search topics<input type="search" placeholder="Try sound, roof hole or diesel tank" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <label>Topic group<select value={group} onChange={e=>setGroup(e.target.value)}><option value="">All topics</option>{Object.entries(groups).map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label></div>;
}
function Coverage({items,open}: {items:VisitLesson[];open:OpenView}) {
  return <div className="visit-table-wrap" tabIndex={0} role="region" aria-label="Topic coverage table"><table className="visit-table">
    <caption>Lesson coverage and source review</caption><thead><tr><th scope="col">Topics and lesson</th><th scope="col">Site example</th><th scope="col">Rule source and review</th><th scope="col">Assessment</th></tr></thead>
    <tbody>{items.map(l=>{const refs=rulesFor(l.rule);return <tr key={l.id}>
      <th scope="row"><button className="visit-link" onClick={()=>open("lesson",l.id)}>{l.title}</button><small>{subjects[l.id] ?? l.summary}</small></th>
      <td>{l.example}</td><td>{refs.length ? refs.map(r=><p key={r.id}><a href={r.url} target="_blank" rel="noreferrer">{r.title}</a><small>{r.status} · {r.checked}</small></p>) : "Qualitative scenario. Verify against the site procedure."}</td>
      <td>{l.recognition.prompt}<details><summary>Decision and changed scenario</summary><p>{l.decision.prompt}</p><p>{l.transfer.prompt}</p></details></td></tr>;})}</tbody></table></div>;
}

export function Visit({view,topic,entries,prefix,save,open,query,setQuery}:Props) {
  const [group,setGroup] = useState("");
  const grouped = useMemo(()=>entriesByTopic(entries),[entries]);
  if (view==="rules") return <RuleBook key={topic} initialRule={topic}/>;
  if (view==="records") return <Records entries={entries} prefix={prefix} save={save} selected={topic} onSelect={id=>open("records",id)}/>;
  if (view==="progress") return <ProgressSummary entries={entries} open={open}/>;
  if (view==="topics" || view==="coverage") {
    const items=searchLessons(query,group), coverage=view==="coverage";
    return <section><h2>{coverage ? "Coverage table" : "Learn by Topic"}</h2>
      <div className="visit-actions"><button className="visit-link" onClick={()=>open(coverage?"topics":"coverage")}>{coverage?"Back to topics":"Coverage table"}</button><button className="visit-link" onClick={()=>open("records",recordTemplates[0].id)}>Practice records</button><button className="visit-link" onClick={()=>open("course")}>Course map</button></div>
      <TopicSearch query={query} setQuery={setQuery} group={group} setGroup={setGroup}/>
      <p className="visit-result" role="status">{items.length} {items.length===1?"lesson":"lessons"}</p>
      {!items.length ? <p>No matching lessons. Try a shorter search or choose all topics.</p> : coverage ? <Coverage items={items} open={open}/> : <TopicList items={items} open={open}/>}
    </section>;
  }
  if (view==="lesson") {
    const l=byId.get(topic);
    if (!l) return <section><h2>Choose a lesson</h2><button className="btn" onClick={()=>open("topics")}>Browse topics</button></section>;
    const notes=grouped.get(visitTopic(l.id)) ?? [], original=originalLesson(l.id), props={lesson:l,notes,prefix,save};
    const route=stops.map(stop=>stop[0] as string), sequence=basics.includes(l.id)?[...basics,route[0]]:route;
    const index=sequence.indexOf(l.id), next=index>=0?byId.get(sequence[index+1]):undefined;
    const related=visitLessons.find(other=>other.id!==l.id && other.group===l.group && !grouped.has(visitTopic(other.id)))
      ?? visitLessons.find(other=>other.id!==l.id && other.group===l.group);
    return <section><div className="visit-actions"><button className="visit-link" onClick={()=>open("topics")}>All topics</button><button className="visit-link" onClick={()=>open("first")}>First Site Visit</button></div>
      <article className="learn-panel"><p className="visit-kicker">{groups[l.group]}</p><h2>{l.title}</h2><p>{original?.idea ?? l.summary}</p>
      <LearnExample {...props}/></article>
      {l.rule && <p><button className="visit-link" onClick={()=>open("rules",l.rule)}>View this lesson’s rules and measurements</button></p>}
      {["stp","etp"].includes(l.id) && <p><button className="visit-link" onClick={()=>open("lesson",l.id==="stp"?"etp":"stp")}>{l.id==="stp"?"Compare with an effluent treatment plant":"Compare with a sewage treatment plant"}</button></p>}
      {original && <p><button className="visit-link" onClick={()=>open("practice",original.id)}>Open the original worked example and independent case</button></p>}
      {["reporting","events","permits"].includes(l.id) && <p><button className="btn" onClick={()=>open("records")}>Fill in a practice record</button></p>}
      <PracticeChecks key={l.id} {...props}/>
      {related && notes.some(e=>e.choice != null && e.choice!==0) && <p><button className="visit-link" onClick={()=>open("lesson",related.id)}>Try another case · {related.title}</button></p>}
      <div className="visit-actions">{next && <button className="btn" onClick={()=>open("lesson",next.id)}>Next · {next.title}</button>}<button className="btn" onClick={()=>open("progress")}>My Progress</button></div>
    </section>;
  }
  const last=[...entries].reverse().find(e=>e.topic.startsWith("visit-") && byId.has(e.topic.slice(6)));
  const resume=last && byId.get(last.topic.slice(6));
  const old=[...entries].reverse().find(e=>!e.topic.startsWith("record-") && !e.topic.startsWith("visit-"));
  const due=visitLessons.find(l=>{const d=visitReview(grouped.get(visitTopic(l.id))??[]);return d && d<=new Date();});
  return <section><div className="learn-panel visit-intro"><h2>Start Here — Your First Site Visit</h2>
    <p>Follow a new worker from the gate to the assembly point. At each stop, look for who could be harmed, choose what you can do and identify who should check the fix.</p>
    <div className="visit-actions"><button className="btn primary" onClick={()=>open("lesson",resume?.id ?? "safety")}>{resume?"Continue · "+resume.title:"Start · What is safety?"}</button>
      {old && <button className="btn" onClick={()=>open("practice",old.topic)}>Resume previous course case</button>}</div>
    {due && <p>Ready to revisit · <button className="visit-link" onClick={()=>open("lesson",due.id)}>{due.title}</button></p>}
    </div>
    <h3>Before you enter the site</h3><ol className="visit-basics">{basics.map(id=>{const l=byId.get(id);return l&&<li key={id}><button className="visit-link" onClick={()=>open("lesson",id)}>{l.title}</button></li>;})}</ol>
    <h3>Walk the site</h3><ol className="visit-stops">{stops.map(([id,title])=><li key={id}><button onClick={()=>open("lesson",id)}>{title}</button></li>)}</ol>
    <div className="visit-actions"><button className="btn" onClick={()=>open("records")}>Practise a written report</button><button className="btn" onClick={()=>open("course")}>Advanced course map</button></div>
  </section>;
}
