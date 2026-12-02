import { useEffect, useRef, useState } from "react";
import type { Api } from "../../api";
import { uuid } from "../../storage";
import { byId, visitLessons } from "./catalogue";

type Grant={id:string;siteId:string;site:string;topic:string;scope:string;mentor:string;mine:boolean};
export type Observed={id:string;topic:string;scope:string;observedOn:string;appointedScope:string;evidence:string;mentor:string;site:string};
type FieldData={own:Observed[];sites:{id:string;name:string}[];grants:Grant[]};
const lessonName=(topic:string)=>byId.get(topic.slice(6))?.title ?? topic;
const today=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());

export function useFieldEvidence(api:Api) {
  const [data,setData]=useState<FieldData>(),[error,setError]=useState(""),[revision,setRevision]=useState(0);
  useEffect(()=>{let active=true;
    api.get<FieldData>("/learning/field").then(v=>{if(active){setData(v);setError("");}}).catch(()=>{if(active)setError("Field assessments could not be loaded.");});
    return ()=>{active=false;};
  },[api,revision]);
  return {data,error,refresh:()=>setRevision(v=>v+1)};
}

function FieldForm({api,data,refresh}:{api:Api;data:FieldData;refresh:()=>void}) {
  const mine=data.grants.filter(g=>g.mine), [grantId,setGrant]=useState(""), [site,setSite]=useState(""), [topic,setTopic]=useState("safety");
  const [busy,setBusy]=useState(false), [notice,setNotice]=useState(""), busyRef=useRef(false);
  const request=useRef<{payload:string;id:string}|null>(null);
  const selected=mine.find(g=>g.id===grantId) ?? mine[0];
  async function write(path:string,body:unknown,message:string,form?:HTMLFormElement) {
    if(busyRef.current)return;
    busyRef.current=true;setBusy(true);setNotice("");
    try {await api.post(path,body); form?.reset(); request.current=null;setNotice(message);refresh();}
    catch(e){setNotice(e instanceof Error?e.message:"Could not save. Reconnect and try again.");}
    finally{busyRef.current=false;setBusy(false);}
  }
  return <>{mine.length>0&&<details className="visit-inset"><summary>Record an observed field assessment</summary>
    <p>Use this register after you have personally observed the learner working within your appointment.</p>
    <form onSubmit={e=>{e.preventDefault();const node=e.currentTarget,fd=new FormData(node),payload={grantId:selected.id,learnerCode:fd.get("learner"),observedOn:fd.get("date"),scope:fd.get("scope"),evidence:fd.get("evidence"),witnessed:fd.get("witnessed")==="on"};
      const signature=JSON.stringify(payload);if(request.current?.payload!==signature)request.current={payload:signature,id:uuid()};
      void write("/learning/field-signoffs",{...payload,id:request.current.id},"Observed assessment recorded.",node);}}>
      <label>Your assessment appointment<select value={selected.id} onChange={e=>setGrant(e.target.value)}>{mine.map(g=><option key={g.id} value={g.id}>{g.site} · {lessonName(g.topic)}</option>)}</select></label>
      <p>Appointed scope · {selected.scope}</p>
      <label>Learner employee code<input name="learner" required maxLength={100}/></label><label>Date observed in India<input name="date" type="date" max={today()} required/></label>
      <label>Task and scope personally observed<input name="scope" required minLength={8} maxLength={600}/></label>
      <label>Observed performance and evidence reference<textarea name="evidence" required minLength={12} maxLength={2000}/></label>
      <label className="off-confirm"><input type="checkbox" name="witnessed" required/>I personally observed this learner within this appointment and verified the evidence.</label>
      <button className="btn primary" disabled={busy}>Record supervised field sign-off</button></form></details>}
    {data.sites.length>0 && <details className="visit-inset"><summary>Manage mentor appointments</summary>
      <p>Appoint a qualified site verifier, safety officer, site head or EHS manager for a specific lesson and observed task.</p>
      <form onSubmit={e=>{e.preventDefault();const f=e.currentTarget,d=new FormData(f);void write("/learning/mentors",{siteId:site||data.sites[0].id,topic:"visit-"+topic,mentorCode:d.get("mentor"),scope:d.get("scope")},"Mentor appointment saved.",f);}}>
      <label>Assessment site<select value={site||data.sites[0].id} onChange={e=>setSite(e.target.value)}>{data.sites.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label>Course lesson<select value={topic} onChange={e=>setTopic(e.target.value)}>{visitLessons.map(l=><option value={l.id} key={l.id}>{l.title}</option>)}</select></label>
      <label>Mentor employee code<input required name="mentor" maxLength={100}/></label><label>Authorised observation scope<input required minLength={8} name="scope" maxLength={600}/></label>
      <button className="btn" disabled={busy}>Appoint mentor</button></form>
      {data.grants.filter(g=>data.sites.some(s=>s.id===g.siteId)).map(g=><details className="visit-inset" key={g.id}><summary>{g.mentor} · {g.site} · {lessonName(g.topic)}</summary>
      <p>{g.scope}</p><button className="btn" disabled={busy} onClick={()=>void write("/learning/mentors/"+g.id+"/revoke",{},"Appointment ended. Earlier observations are retained.")}>End this appointment</button></details>)}</details>}
    {notice&&<p role="status">{notice}</p>}</>;
}

export function FieldEvidence({api,field}:{api:Api;field:ReturnType<typeof useFieldEvidence>}) {
  const {data,error,refresh}=field;
  return <section className="learn-panel"><h3>Supervised Field Sign-off</h3>
    <p>An appointed mentor records the task, date and evidence after observing you at the site.</p>
    {error&&<p role="alert">{error} <button className="visit-link" onClick={refresh}>Retry field assessments</button></p>}
    {data?<>{!data.own.length&&<p>No supervised observations recorded.</p>}
      {data.own.map(x=><details className="visit-inset" key={x.id}><summary>{lessonName(x.topic)} · {x.observedOn}</summary><p>{x.site} · {x.mentor}</p><p>Appointed scope · {x.appointedScope}</p><p>Observed task · {x.scope}</p><p>Evidence · {x.evidence}</p></details>)}
      <FieldForm api={api} data={data} refresh={refresh}/></>:!error&&<p role="status">Loading field assessments…</p>}</section>;
}
