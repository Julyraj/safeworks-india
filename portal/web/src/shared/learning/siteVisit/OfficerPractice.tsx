import { useRef, useState } from "react";
import { readLocal, writeLocal, type Entry, type Submission } from "../journal";
import { uuid } from "../../storage";
import { answerOrder, groups, visitTopic } from "./model";
import { mathExercises } from "./officerMath";
import { measurementChecks } from "./officerPlant";
import { seniorCases } from "./officerSenior";
import type { Save } from "./Lesson";
import type { OpenView } from "./Visit";

type Work = {entries:Entry[];prefix:string;save:Save};
type Draft = {values:Record<string,string>;id:string};
function useAnswer(key:string, save:Save) {
  const empty = ():Draft => ({values:{},id:uuid()});
  const [draft,setDraft] = useState(()=>readLocal<Draft>(key,empty()));
  const [busy,setBusy] = useState(false), [notice,setNotice]=useState("");
  const pending=useRef(false);
  function set(name:string,value:string) {
    const next={id:uuid(),values:{...draft.values,[name]:value}};
    setDraft(next); writeLocal(key,next); setNotice("");
  }
  async function submit(data:Omit<Submission,"id"|"assessment">,onSaved?:()=>void) {
    if (pending.current) return false;
    pending.current=true; setBusy(true); setNotice("");
    try {
      await save({...data,id:draft.id,assessment:null});
      onSaved?.();
      const next=empty(); setDraft(next); writeLocal(key,next);
      return true;
    } catch { setNotice("Your answer could not be saved. Reconnect and submit this draft again."); return false; }
    finally { pending.current=false; setBusy(false); }
  }
  return {v:draft.values,set,submit,busy,notice};
}

function Choices({label,items,value,change,name}:{label:string;items:string[];value?:string;change:(s:string)=>void;name:string}) {
  return <fieldset className="off-options"><legend>{label}</legend>{answerOrder(name).map(i=><label key={i}>
    <input type="radio" name={name} checked={value===items[i]} onChange={()=>change(items[i])}/>{items[i]}</label>)}</fieldset>;
}
function Attempts({notes}:{notes:Entry[]}) {
  if(!notes.length) return null;
  return <details className="visit-inset"><summary>Saved attempts ({notes.length})</summary>
    {[...notes].reverse().map(n=><div className="learn-note" key={n.id}><small>{new Date(n.createdAt).toLocaleDateString("en-IN")}</small><p>{n.body}</p></div>)}</details>;
}

export function Measurement({id,entries,prefix,save}:Work & {id:string}) {
  const check=measurementChecks[id], topic=visitTopic(id), form=useAnswer(prefix+topic+".measure",save);
  const [retry,setRetry]=useState(false);
  if(!check) return null;
  const notes=entries.filter(e=>e.topic===topic && e.stage==="measurement"), last=notes.at(-1);
  const response=["I need more information","Approve using this reading","Apply the same value to every task"];
  const choices=[check.distractors[0],check.missing[0],check.missing[1],check.distractors[1],check.missing[2]];
  const selected=choices.filter(m=>form.v[m]==="yes");
  const passed=form.v.decision===response[0] && selected.length===check.missing.length && check.missing.every(m=>selected.includes(m));
  return <article className="visit-quiz" aria-label="Measurement evidence"><h3>What is missing from the measurement?</h3><p>{check.prompt}</p>
    {last && !retry ? <><div className={last.passed?"visit-feedback correct":"visit-feedback retry"} role="status"><b>{last.passed?"Evidence check passed.":"Review the missing information."}</b> {check.feedback}</div>
    <button className="btn sm" disabled={form.busy} onClick={()=>setRetry(true)}>Try the evidence check again</button></> :
    <form onSubmit={async e=>{e.preventDefault();await form.submit({topic,stage:"measurement",passed,body:[check.prompt,form.v.decision,...selected,passed?"Evidence check passed.":"Review the missing information.",check.feedback].join("\n")},()=>setRetry(false));}}>
      <fieldset className="off-body" disabled={form.busy}><Choices label="What decision can you make?" name={id+"-evidence-decision"} items={response} value={form.v.decision} change={v=>form.set("decision",v)}/>
      <fieldset className="off-options"><legend>Identify the missing evidence. Choose all that apply.</legend>{choices.map(m=><label key={m}>
      <input type="checkbox" checked={selected.includes(m)} onChange={e=>form.set(m,e.target.checked?"yes":"")}/>{m}</label>)}</fieldset>
      <button className="btn primary" disabled={form.busy || !form.v.decision || !selected.length}>Check measurement evidence</button></fieldset>{form.notice&&<p role="alert">{form.notice}</p>}</form>}
    <Attempts notes={notes}/></article>;
}

export function PracticeMenu({open}:{open:OpenView}) {
  return <div className="visit-actions officer-menu" aria-label="Practice formats"><button className="btn" onClick={()=>open("topics")}>Recognition and decisions</button>
    <button className="btn" onClick={()=>open("math")}>Calculation workshop</button><button className="btn" onClick={()=>open("records")}>Practice records</button>
    <button className="btn" onClick={()=>open("senior")}>Senior pathway</button></div>;
}
const normalUnit=(v:string)=>v.trim().toLowerCase().replace(/\s+/g," ").replace(/³/g,"3").replace(/²/g,"2");
type Exercise = typeof mathExercises[number];
function CalculationCase({exercise,index,entries,prefix,save}: Work & {exercise:Exercise;index:number}) {
  const item=exercise.variants[index], topic="calc-"+exercise.id+"-"+(index+1);
  const notes=entries.filter(e=>e.topic===topic), last=notes.at(-1), [retry,setRetry]=useState(false);
  const form=useAnswer(prefix+topic,save), v=form.v;
  const dimensions = [
    {label:"Value",ok:!!v.value?.trim() && Number.isFinite(Number(v.value)) && Math.abs(Number(v.value)-item.value)<=item.tolerance+1e-9,model:String(item.value)},
    {label:"Unit",ok:[item.unit,...item.acceptedUnits].some(u=>normalUnit(u)===normalUnit(v.unit||"")),model:item.unit},
    {label:"Assumption",ok:v.assumption===item.assumption,model:item.assumption},
    {label:"Limit of interpretation",ok:v.limit===item.limit,model:item.limit},
  ];
  const suggestions=[...new Set([item.unit,...item.acceptedUnits])].join(" or ");
  return <article className="visit-quiz" aria-label={"Independent calculation "+(index+1)}><h3>Independent case {index+1}</h3><p>{item.scene}</p>
    {last && !retry ? <><div className={last.passed?"visit-feedback correct":"visit-feedback retry"} role="status"><b>{last.passed?"Calculation passed.":"Review the calculation."}</b><p>{last.body.split("Feedback\n").at(-1)}</p></div>
      <button className="btn sm" disabled={form.busy} onClick={()=>setRetry(true)}>Retry this calculation</button></>:
    <form onSubmit={async e=>{e.preventDefault();const feedback=dimensions.map(d=>d.label+" · "+(d.ok?"Correct":"Review")+" · "+d.model).join("\n");
      await form.submit({topic,stage:"calculation",passed:dimensions.every(d=>d.ok),body:[item.scene,v.value+" "+v.unit,v.assumption,v.limit,"My reasoning · "+v.reason,"Feedback",feedback,item.reason].join("\n")},()=>setRetry(false));}}>
      <fieldset className="off-body" disabled={form.busy}><div className="off-pair"><label>Numerical answer<input required type="number" step="any" value={v.value||""} onChange={e=>form.set("value",e.target.value)}/></label>
      <label>Unit<input required maxLength={100} value={v.unit||""} onChange={e=>form.set("unit",e.target.value)}/></label></div>
      <details className="visit-inset"><summary>Accepted unit notation</summary><p>{suggestions}</p></details>
      <Choices name={topic+"-assumption"} label="Which assumption does your answer need?" items={[item.assumption,...item.wrongAssumptions]} value={v.assumption} change={a=>form.set("assumption",a)}/>
      <Choices name={topic+"-limit"} label="What still needs professional verification?" items={[item.limit,...item.wrongLimits]} value={v.limit} change={a=>form.set("limit",a)}/>
      <label>Explain your reasonableness check<textarea required maxLength={450} value={v.reason||""} onChange={e=>form.set("reason",e.target.value)}/></label>
      <button className="btn primary" disabled={form.busy||!v.value?.trim()||!v.unit?.trim()||!v.assumption||!v.limit||!v.reason?.trim()}>Check calculation</button></fieldset>
      {form.notice&&<p role="alert">{form.notice}</p>}</form>}<Attempts notes={notes}/></article>;
}
export function MathWorkshop({id,open,...work}: Work & {id:string;open:OpenView}) {
  const ex=mathExercises.find(x=>x.id===id);
  const [guided,setGuided]=useState(""),[shown,setShown]=useState(false);
  if(!ex) return <section><h2>Calculation workshop</h2><p>Choose a method. Work through an example, finish the guided problem and then try a different set of figures.</p>
    <ul className="visit-results">{mathExercises.map(x=><li key={x.id}><button className="visit-item" onClick={()=>open("math",x.id)}><strong>{x.title}</strong><span>{x.principle}</span></button></li>)}</ul></section>;
  return <section><button className="visit-link" onClick={()=>open("math")}>All calculations</button><h2>{ex.title}</h2><p>{ex.principle}</p><details className="visit-inset"><summary>Framework and scope</summary><p>{ex.framework}</p><a href={ex.url} target="_blank" rel="noreferrer">{ex.source}</a></details>
    <article className="learn-panel"><h3>Worked example</h3><p>{ex.worked.scene}</p><p>{ex.worked.solution}</p></article>
    <article className="learn-panel"><h3>Finish the guided example</h3><p>{ex.guided.scene}</p><p>{ex.guided.hint}</p>
    <label>Your working<input value={guided} onChange={e=>setGuided(e.target.value)}/></label><button className="btn" disabled={!guided.trim()} onClick={()=>setShown(true)}>Compare the guided solution</button>{shown&&<p role="status">{ex.guided.solution}</p>}</article>
    <CalculationCase exercise={ex} index={0} {...work}/>{work.entries.some(e=>e.topic==="calc-"+ex.id+"-1")&&<CalculationCase exercise={ex} index={1} {...work}/>}</section>;
}

export function SeniorPath({id,open,...work}: Work & {id:string;open:OpenView}) {
  const lesson=seniorCases.find(x=>x.id===id), form=useAnswer(work.prefix+"brief-"+id,work.save);
  if(!lesson) return <section><h2>Senior pathway</h2><p>Work from the evidence available at the decision meeting. Write what you would authorise, what must wait and how the organisation will verify the result.</p>
    <ul className="visit-results">{seniorCases.map(x=><li key={x.id}><button className="visit-item" onClick={()=>open("senior",x.id)}><strong>{x.title}</strong><span>{x.module} · {groups[x.module as keyof typeof groups]}</span></button></li>)}</ul></section>;
  const topic="brief-"+id, notes=work.entries.filter(e=>e.topic===topic), fields=["Decision under uncertainty","Written recommendation, owner and deadline","Evidence and effectiveness check"];
  return <section><button className="visit-link" onClick={()=>open("senior")}>All senior cases</button><h2>{lesson.title}</h2><p>{lesson.scene}</p>
    <article className="learn-panel"><h3>Evidence available</h3><ul>{lesson.evidence.map(e=><li key={e}>{e}</li>)}</ul>
      <details className="visit-inset"><summary>Three role levels</summary><dl className="visit-facts">{[["Fresher — recognise and escalate",lesson.recognition],["Supervisor — verify and control",lesson.supervisor],["Specialist or EHS lead — design, govern and audit",lesson.specialist]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></details></article>
    {lesson.investigationExample&&<details className="visit-inset"><summary>Published investigation example</summary>
      <p>{lesson.investigationExample.finding}</p><a href={lesson.investigationExample.url} target="_blank" rel="noreferrer">{lesson.investigationExample.source}</a></details>}
    <article className="learn-panel"><h3>Make the decision</h3><p>{lesson.question}</p><form onSubmit={e=>{e.preventDefault();void form.submit({topic,stage:"brief",body:fields.map(k=>k+"\n"+form.v[k]).join("\n\n")});}}>
    <fieldset className="off-body" disabled={form.busy}>{fields.map(k=><label key={k}>{k}<textarea required maxLength={1100} value={form.v[k]||""} onChange={e=>form.set(k,e.target.value)}/></label>)}
    <button className="btn primary" disabled={form.busy||!fields.every(k=>form.v[k]?.trim())}>Save recommendation</button></fieldset>{form.notice&&<p role="alert">{form.notice}</p>}</form>
    {notes.length>0&&<div className="visit-feedback correct" role="status"><h4>Compare your recommendation</h4><p>{lesson.recommendation}</p><h4>Evidence a manager or auditor should request</h4><p>{lesson.auditorEvidence}</p></div>}<Attempts notes={notes}/></article>
    <p><button className="visit-link" onClick={()=>open("lesson",id)}>Open the teaching example</button></p>
    <details className="visit-inset"><summary>Source and scope</summary><p><a href={lesson.url} target="_blank" rel="noreferrer">{lesson.source}</a></p>{lesson.references?.map(r=><p key={r.url}><a href={r.url} target="_blank" rel="noreferrer">{r.label}</a></p>)}</details></section>;
}
