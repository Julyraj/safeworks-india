import { useMemo, useState } from "react";
import type { Api } from "../../api";
import type { Entry } from "../journal";
import { byId, originalLesson, searchLessons, stops, visitLessons } from "./catalogue";
import { CourseCoverage } from "./CourseCoverage";
import { MathWorkshop, Measurement, SeniorPath } from "./OfficerPractice";
import { mathExercises } from "./officerMath";
import { seniorCases } from "./officerSenior";
import { moduleIds, prerequisites, roleLevel, type Module } from "./pathways";
import { LearnExample, PracticeChecks, type Save } from "./Lesson";
import { groups, visitTopic, type VisitLesson } from "./model";
import { entriesByTopic, visitReview } from "./progress";
import { ProgressSummary } from "./VisitProgress";
import { Records } from "./RecordExercises";
import { recordTemplates } from "./records";
import { RuleBook } from "./RuleBook";

export type OpenView = (view:string,id?:string)=>void;
type Props = {api:Api; view:string; topic:string; entries:Entry[]; prefix:string; save:Save; open:OpenView; query:string; setQuery:(value:string)=>void};
export const newViews = ["first","topics","lesson","rules","progress","coverage","records","senior","math"];
const basics = ["safety","risk-basics","acts","events","reporting","permits","tools","controls","danger"];
function TopicList({items,open}: {items:VisitLesson[];open:OpenView}) {
  return <ul className="visit-results">{items.map(l=><li key={l.id}><button className="visit-item" onClick={()=>open("lesson",l.id)}>
    <strong>{l.title}</strong><span>{l.summary}</span></button></li>)}</ul>;
}
function TopicSearch({query,setQuery,group,setGroup}: {query:string;setQuery:(s:string)=>void;group:string;setGroup:(s:string)=>void}) {
  return <div className="visit-filters"><label>Search topics<input type="search" placeholder="Try sound, roof hole or diesel tank" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <label>Topic group<select value={group} onChange={e=>setGroup(e.target.value)}><option value="">All topics</option>{moduleIds.map(id=><option key={id} value={id}>{id==="Basics"?"":id+" · "}{groups[id]}</option>)}</select></label></div>;
}
function ModuleList({items,open}:{items:VisitLesson[];open:OpenView}) {
  return <div>{moduleIds.map(id=>{
    const selected=items.filter(l=>l.group===id);
    if(!selected.length)return null;
    return <details className="off-module" key={id}><summary>{id==="Basics"?"":id+" · "}{groups[id]} ({selected.length})</summary>
      <p>{roleLevel(id)}</p><Prerequisites module={id} open={open}/><TopicList items={selected} open={open}/></details>;
  })}</div>;
}
function Prerequisites({module,open,except}:{module:Module;open:OpenView;except?:string}) {
  const items=prerequisites[module].filter(id=>id!==except);
  return items.length?<p>Suggested preparation · {items.map((id,i)=><span key={id}>{i>0?" · ":""}<button className="visit-link" onClick={()=>open("lesson",id)}>{byId.get(id)?.title}</button></span>)}</p>:<p>First visit. No preparation needed.</p>;
}

export function Visit({api,view,topic,entries,prefix,save,open,query,setQuery}:Props) {
  const [group,setGroup] = useState("");
  const grouped = useMemo(()=>entriesByTopic(entries),[entries]);
  const work={entries,prefix,save};
  if (view==="math") return <MathWorkshop key={topic} id={topic} open={open} {...work}/>;
  if (view==="senior") return <SeniorPath key={topic} id={topic} open={open} {...work}/>;
  if (view==="rules") return <RuleBook key={topic} initialRule={topic}/>;
  if (view==="records") return <Records entries={entries} prefix={prefix} save={save} selected={topic} onSelect={id=>open("records",id)}/>;
  if (view==="progress") return <ProgressSummary api={api} entries={entries} open={open}/>;
  if (view==="topics" || view==="coverage") {
    const items=searchLessons(query,group), coverage=view==="coverage";
    return <section><h2>{coverage ? "Coverage table" : "Learn by Topic"}</h2>
      <div className="visit-actions"><button className="visit-link" onClick={()=>open(coverage?"topics":"coverage")}>{coverage?"Back to topics":"Coverage table"}</button><button className="visit-link" onClick={()=>open("records",recordTemplates[0].id)}>Practice records</button><button className="visit-link" onClick={()=>open("course")}>Course map</button></div>
      <TopicSearch query={query} setQuery={setQuery} group={group} setGroup={setGroup}/>
      <p className="visit-result" role="status">{items.length} {items.length===1?"lesson":"lessons"}</p>
      {!items.length ? <p>No matching lessons. Try a shorter search or choose all topics.</p> : coverage ? <CourseCoverage items={items} open={open}/> : query.trim() ? <TopicList items={items} open={open}/> : <ModuleList items={items} open={open}/>}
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
      <LearnExample key={"example-"+l.id} {...props}/></article>
      <details className="visit-inset"><summary>Preparation and role level</summary><p>{roleLevel(l.group as Module)}</p><Prerequisites module={l.group as Module} open={open} except={l.id}/></details>
      {seniorCases.some(c=>c.id===l.id)&&<p><button className="btn" onClick={()=>open("senior",l.id)}>Write the senior decision</button></p>}
      {mathExercises.some(x=>x.topic===l.id)&&<section className="learn-panel"><h3>Work the calculations</h3>{mathExercises.filter(x=>x.topic===l.id).map(x=><p key={x.id}><button className="visit-link" onClick={()=>open("math",x.id)}>{x.title}</button></p>)}</section>}
      {l.rule && <p><button className="visit-link" onClick={()=>open("rules",l.rule)}>View this lesson’s rules and measurements</button></p>}
      {["stp","etp"].includes(l.id) && <p><button className="visit-link" onClick={()=>open("lesson",l.id==="stp"?"etp":"stp")}>{l.id==="stp"?"Compare with an effluent treatment plant":"Compare with a sewage treatment plant"}</button></p>}
      {original && <p><button className="visit-link" onClick={()=>open("practice",original.id)}>Open the original worked example and independent case</button></p>}
      {l.id==="exits" && <p><button className="btn" onClick={()=>open("records","exit-route")}>Write the Workshop Exit E2 observation</button></p>}
      {l.id==="reporting" && <p><button className="btn" onClick={()=>open("records","report-rewrite")}>Rewrite “area unsafe”</button></p>}
      {["events","permits"].includes(l.id) && <p><button className="btn" onClick={()=>open("records")}>Fill in a practice record</button></p>}
      <PracticeChecks key={l.id} {...props}/>
      {["light","noise"].includes(l.id)&&<Measurement key={"measurement-"+l.id} id={l.id} {...work}/>}
      {related && notes.some(e=>e.choice != null && e.choice!==0) && <p><button className="visit-link" onClick={()=>open("lesson",related.id)}>Try another case · {related.title}</button></p>}
      <div className="visit-actions">{next && <button className="btn" onClick={()=>open("lesson",next.id)}>Next · {next.title}</button>}<button className="btn" onClick={()=>open("progress")}>My Progress</button></div>
    </section>;
  }
  const last=[...entries].reverse().find(e=>e.topic.startsWith("visit-") && byId.has(e.topic.slice(6)));
  const resume=last && byId.get(last.topic.slice(6));
  const old=[...entries].reverse().find(e=>["attempt","review","portfolio","evidence","defence"].includes(e.stage));
  const due=visitLessons.find(l=>{const d=visitReview(grouped.get(visitTopic(l.id))??[]);return d && d<=new Date();});
  return <section><div className="learn-panel visit-intro"><h2>Start Here — Your First Site Visit</h2>
    <p>Follow a new worker from the gate to the assembly point. At each stop, look for who could be harmed, choose what you can do and identify who should check the fix.</p>
    <div className="visit-actions"><button className="btn primary" onClick={()=>open("lesson",resume?.id ?? "safety")}>{resume?"Continue · "+resume.title:"Start · What is safety?"}</button>
      {old && <button className="btn" onClick={()=>open("practice",old.topic)}>Resume previous course case</button>}</div>
    {due && <p>Ready to revisit · <button className="visit-link" onClick={()=>open("lesson",due.id)}>{due.title}</button></p>}
    </div>
    <details className="off-module"><summary>Before you enter the site · nine foundations</summary><ol className="visit-basics">{basics.map(id=>{const l=byId.get(id);return l&&<li key={id}><button className="visit-link" onClick={()=>open("lesson",id)}>{l.title}</button></li>;})}</ol></details>
    <details className="off-module"><summary>Walk the site · 14 stops</summary><ol className="visit-stops">{stops.map(([id,title])=><li key={id}><button onClick={()=>open("lesson",id)}>{title}</button></li>)}</ol></details>
    <div className="visit-actions"><button className="btn" onClick={()=>open("records")}>Practise a written report</button><button className="btn" onClick={()=>open("senior")}>Senior pathway</button></div>
  </section>;
}
