import { useRef, useState } from "react";
import { uuid } from "../../storage";
import { readLocal, writeLocal, type Entry } from "../journal";
import { recordTopic } from "./model";
import { recordTemplates } from "./records";
import type { Save } from "./Lesson";

type Template = (typeof recordTemplates)[number];
function RecordForm({template, prefix, save, notes}: {template:Template; prefix:string; save:Save; notes:Entry[]}) {
  const key = prefix + recordTopic(template.id) + ".draft";
  const empty = () => ({id:uuid(), values:template.fields.map(()=>"")});
  const [draft, setDraft] = useState(()=>readLocal(key, empty()));
  const [notice, setNotice] = useState(""), [pending,setPending] = useState(false);
  const busy = useRef(false);
  const body = template.fields.map((name,i)=>name + " · " + (draft.values[i] || "").trim()).join("\n");
  function edit(index:number,value:string) {
    const values = [...draft.values]; values[index]=value;
    const next = {id:uuid(), values}; setDraft(next); writeLocal(key,next); setNotice("");
  }
  async function submit(e:React.FormEvent) {
    e.preventDefault(); if (busy.current || body.length > 5000 || template.fields.some((_,i)=>!draft.values[i]?.trim())) return;
    busy.current=true; setPending(true);
    try {
      await save({id:draft.id,topic:recordTopic(template.id),stage:"record",body,assessment:null});
      const next=empty(); setDraft(next); writeLocal(key,next); setNotice("Practice record saved to your learning journal.");
    } catch { setNotice("Your record could not be saved. Keep this tab open and retry when connected."); }
    finally {busy.current=false; setPending(false);}
  }
  return <><h4>Completed example</h4><p className="visit-record-example">{template.example}</p>
    <h4>Your blank practice record</h4><form className="learn-form" onSubmit={submit}>
      {template.fields.map((field,i)=><label key={field}>{field}<textarea rows={2} value={draft.values[i] || ""} onChange={e=>edit(i,e.target.value)} disabled={pending} required maxLength={4500}/></label>)}
      {body.length>5000 && <p role="alert">Shorten the record to 5,000 characters including field names.</p>}
      <button className="btn primary" disabled={pending || body.length>5000 || template.fields.some((_,i)=>!draft.values[i]?.trim())}>{pending ? "Saving…" : "Save training record"}</button>
      <p role="status">{notice}</p></form>
    {notes.length>0 && <details><summary>Saved practice records ({notes.length})</summary>{notes.map(n=><p className="visit-record-example" key={n.id}>{n.body}</p>)}</details>}
    {template.screen && <p><a href={template.screen}>View the related SafeWorks screen</a> for operational work. Use the practice form above for this exercise.</p>}
  </>;
}

export function Records({entries,prefix,save,selected,onSelect}: {entries:Entry[];prefix:string;save:Save;selected:string;onSelect:(id:string)=>void}) {
  const template=recordTemplates.find(t=>t.id===selected) ?? recordTemplates[0];
  return <section><h2>Practice records</h2><p>Use fictional names and readings. Your drafts and submissions belong to your learning journal.</p>
    <label className="visit-select">Record type<select value={template.id} onChange={e=>onSelect(e.target.value)}>{recordTemplates.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
    <article className="learn-panel"><h3>{template.title}</h3>
      <RecordForm key={template.id} template={template} prefix={prefix} save={save} notes={entries.filter(e=>e.topic===recordTopic(template.id))}/></article>
  </section>;
}
