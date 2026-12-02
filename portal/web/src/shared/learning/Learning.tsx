import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { Api } from "../api";
import { uuid } from "../storage";
import { capstones, course, diagnostic, lessons, type Case } from "./course";
import { checkpoint, nextReview, readLocal, stageName, useJournal, writeLocal, type Assessment, type Entry, type Stage, type Submission } from "./journal";
import { byId as visitById } from "./siteVisit/catalogue";
import { LearnExample, PracticeChecks } from "./siteVisit/Lesson";
import { visitTopic } from "./siteVisit/model";
import { PracticeMenu } from "./siteVisit/OfficerPractice";
import { Visit, newViews } from "./siteVisit/Visit";
import "./learning.css";
import "./siteVisit/visit.css";

type FormProps = {
  topic: string; prefix: string; stage: Stage; label: string; button: string;
  save: (entry: Submission) => Promise<void>; afterSave?: () => void;
};
function EntryForm({ topic, prefix, stage, label, button, save, afterSave }: FormProps) {
  const key = prefix + topic + "." + stage;
  const initial = () => ({ id: uuid(), body: "", assessment: null as Assessment | null });
  const [draft, setDraft] = useState(() => readLocal(key, initial()));
  const [busy, setBusy] = useState(false), [notice, setNotice] = useState("");
  const active = useRef(false);
  function update(change: Partial<typeof draft>) {
    const next = { ...draft, ...change, id: uuid() };
    setDraft(next);
    setNotice(writeLocal(key, next) ? "Draft kept in this tab." : "Draft storage is unavailable. Keep this page open until you save.");
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (active.current || !draft.body.trim() || (stage === "review" && !draft.assessment)) return;
    active.current = true; setBusy(true);
    try {
      await save({ ...draft, body: draft.body.trim(), topic, stage });
      const empty = initial(); setDraft(empty); writeLocal(key, empty);
      setNotice("Saved to your learning journal."); afterSave?.();
    } catch (err) {
      setNotice((err instanceof Error ? err.message + " " : "") + "Your answer is still here. Reconnect and try saving again.");
    } finally { active.current = false; setBusy(false); }
  }
  return <form className="learn-form" onSubmit={submit}>
    <label htmlFor={stage + "-body"}>{label}</label>
    <textarea id={stage + "-body"} rows={4} maxLength={5000} value={draft.body} disabled={busy}
      onChange={e => update({ body: e.target.value })} required />
    {stage === "review" && <fieldset><legend>When should this case return?</legend>
      {(["practise", "revisit"] as const).map(mark => <label key={mark}><input type="radio" name="review-interval"
        checked={draft.assessment === mark} disabled={busy} onChange={() => update({ assessment: mark })}/>
        {mark === "practise" ? "Practise again tomorrow" : "Extend my review interval"}</label>)}</fieldset>}
    <div className="learn-form-end"><button className="btn primary" disabled={busy || !draft.body.trim() || (stage === "review" && !draft.assessment)}>{busy ? "Saving…" : button}</button>
      <small role="status">{notice}</small></div>
  </form>;
}

export default function Learning({ api, userId }: { api: Api; userId: string }) {
  const [params, setParams] = useSearchParams();
  const { entries, prefix, message, ready, retry, save } = useJournal(api, userId);
  const view = params.get("view") || "first";
  const selectedTopic = params.get("topic") || "";
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (page.current) {
      page.current.scrollTop = 0;
      page.current.scrollIntoView({block:"start"});
    }
  }, [view, selectedTopic]);
  const topic: Case = course.find(c => c.id === params.get("topic")) ?? diagnostic;
  const study = lessons.find(c => c.id === topic.id), cap = capstones.find(c => c.id === topic.id);
  const expanded = study && visitById.get("advanced-" + study.id);
  const expandedProps = expanded && {lesson:expanded, notes:entries.filter(e=>e.topic===visitTopic(expanded.id)), prefix, save};
  const mine = entries.filter(e => e.topic === topic.id), attempts = mine.filter(e => e.stage === "attempt");
  const lastAnswer = attempts[attempts.length-1], foundEvidence = mine.some(e => e.stage === "evidence");
  const defended = mine.some(e => e.stage === "defence");
  const [editing, setEditing] = useState(false), [exportInfo, setExportInfo] = useState("");
  useEffect(() => { setEditing(false); setExportInfo(""); }, [view, topic.id]);
  function open(tab: string, id?: string) {
    const target = id ?? (tab === "practice" ? topic.id : "");
    setEditing(false); setParams(target ? { view: tab, topic: target } : { view: tab });
  }
  function setQuery(value:string) {
    const next = new URLSearchParams(params);
    if (value) next.set("q",value); else next.delete("q");
    setParams(next,{replace:true});
  }
  const form = { topic: topic.id, prefix, save };
  const attempted = new Set(entries.filter(e => e.stage === "attempt").map(e => e.topic));
  const due = course.filter(c => { const date = nextReview(entries, c.id); return date && date <= new Date(); });
  async function copy() {
    try { await navigator.clipboard.writeText(checkpoint(entries)); setExportInfo("Checkpoint copied."); }
    catch { setExportInfo("Use Download checkpoint to keep a text copy."); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([checkpoint(entries)], {type:"text/plain;charset=utf-8"}));
    const a = document.createElement("a"); a.href = url; a.download = "SafeWorks-learning-checkpoint.txt"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); setExportInfo("Checkpoint downloaded.");
  }
  return <div className="learn-page" ref={page}>
    <header className="learn-head"><div><h1>Learning</h1><p>Safety engineering, occupational health, environment and ESG (environmental, social and governance) for Indian workplaces.</p></div>
    {["practice","course","journal"].includes(view) && <div className="learn-count"><strong>{attempted.size} / {course.length}</strong><span>original cases attempted</span></div>}</header>
    <nav className="learn-tabs" aria-label="Learning sections">
      {[["first","First Site Visit"],["topics","Learn by Topic"],["rules","Rules and Numbers"],["practice","Practise a Scenario"],["progress","My Progress"]].map(([id,name]) =>
        <button key={id} aria-current={(view === id || (id==="topics" && ["lesson","coverage"].includes(view)) || (id==="practice" && ["course","senior","math","records"].includes(view)) || (id==="progress" && view==="journal")) ? "page" : undefined} onClick={() => open(id)}>{name}</button>)}
    </nav>
    {["practice","course","journal"].includes(view) && <nav className="visit-actions visit-legacy-nav" aria-label="Original course">
      {[["practice","Practice"],["course","Course map"],["journal","My journal"]].map(([id,name])=><button className="visit-link" key={id} aria-current={id===view?"page":undefined} onClick={()=>open(id)}>{name}</button>)}</nav>}
    {view==="practice" && <PracticeMenu open={open}/>}
    {message && <div className="learn-alert" role="status">{message} <button className="btn sm" onClick={retry}>Retry</button></div>}
    {!ready ? <p role="status">Loading saved learning progress…</p> : newViews.includes(view) ? <Visit api={api} view={view} topic={params.get("topic") ?? ""} entries={entries} prefix={prefix} save={save}
      open={open} query={params.get("q") ?? ""} setQuery={setQuery}/> : view === "course" ? <>
      <h2>Your course map</h2><p>Begin with a decision, follow the evidence and then defend it when the facts change. Each topic includes a worked example, a practice case and a portfolio brief.</p>
      <div className="learn-course">{lessons.map((unit, i) => <details key={unit.id}>
        <summary><span className="learn-index">{String(i+1).padStart(2,"0")}</span><strong>{unit.title}</strong><span>{attempted.has(unit.id) ? "Attempt saved" : unit.setting}</span></summary>
        <div><p>{unit.idea}</p><p>{unit.topics}</p><p><b>Portfolio</b> · {unit.portfolio}</p><button className="btn" onClick={() => open("practice",unit.id)}>Open practice</button></div></details>)}</div>
      <h2>Final simulations</h2><div className="learn-capstones">{capstones.map(c=><button key={c.id} onClick={()=>open("practice",c.id)}><b>{c.title}</b><span>Three evidence stages →</span></button>)}</div>
      <p><button className="btn" onClick={() => open("practice", diagnostic.id)}>Open the first exercise</button></p>
    </> : view === "journal" ? <>
      <div className="learn-journal-head"><div><h2>Your learning journal</h2><p>Saved answers belong to your account. Practice records and reflections carry no field sign-off.</p></div>
      {entries.length > 0 && <div className="learn-actions"><button className="btn" onClick={copy}>Copy checkpoint</button><button className="btn" onClick={download}>Download checkpoint</button></div>}</div>
      {exportInfo && <p role="status">{exportInfo}</p>}
      {entries.some(e=>e.topic.startsWith("visit-") || e.topic.startsWith("record-")) && <p><button className="visit-link" onClick={()=>open("progress")}>Review first site visit answers and training records</button></p>}
      {due.length > 0 && <div className="learn-panel"><h3>Ready to review</h3>{due.map(c=><button key={c.id} className="btn sm" onClick={()=>open("practice",c.id)}>{c.title}</button>)}</div>}
      {!entries.length ? <div className="learn-panel"><h3>{ready ? "Your first entry starts here" : "Loading your journal…"}</h3>
        <p>Answer the factory scenario to record your first decision.</p><button className="btn" onClick={()=>open("practice",diagnostic.id)}>Open the exercise</button></div> :
        course.map(c => {
          const notes = entries.filter(e => e.topic === c.id);
          if (!notes.length) return null;
          return <details key={c.id} className="learn-record"><summary><strong>{c.title}</strong><span>{notes.length} {notes.length === 1 ? "entry" : "entries"}</span></summary>
          <p>Next review · {nextReview(entries,c.id)?.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) ?? "After first practice"}</p>
          {notes.map(e=><div className="learn-note" key={e.id}><b>{stageName[e.stage]}</b> <small>{new Date(e.createdAt).toLocaleString("en-IN")}</small><p>{e.body}</p></div>)}
          <button className="btn" onClick={()=>open("practice",c.id)}>Revisit case</button></details>;
        })}
      <div className="learn-panel"><h3>What the record means</h3><p>Classroom evidence explains an idea. Simulation evidence records a decision and its defence. Supervised field competence requires a qualified person to observe the work. A safety-critical error calls for another case and a corrected decision.</p></div>
    </> : <>
      {topic.id === diagnostic.id && <div className="learn-roadmap"><b>Your roadmap</b><p>Recognise hazards → choose controls → verify the evidence → defend a decision.</p></div>}
      {study && <section className="learn-panel"><h2>{study.title}</h2><p>{study.idea}</p>{expandedProps && <LearnExample key={expanded!.id} {...expandedProps}/>}<details><summary>Worked example and guided practice</summary><p>{study.example}</p><p><b>Try on paper</b> · {study.guided}</p></details>
        {expandedProps && <details className="visit-extra-checks"><summary>Practise recognition and decisions</summary><PracticeChecks key={expanded!.id} {...expandedProps}/></details>}</section>}
      <section className="learn-case" key={topic.id}>
        <p className="learn-context">{topic.setting} · Fictional exercise</p><h2>{study ? "Independent case" : topic.title}</h2><p className="learn-scene">{topic.scene}</p>
        {(!lastAnswer || editing) ? <EntryForm key={topic.id+"attempt"} {...form} stage="attempt" label={topic.question} button={lastAnswer ? "Save revised answer" : "Save my answer"} afterSave={()=>setEditing(false)}/> :
          <div className="learn-answer"><h3>Your latest decision</h3><p>{lastAnswer.body}</p><button className="btn sm" onClick={()=>setEditing(true)}>Revise answer</button></div>}
      </section>
      {lastAnswer && cap && <section className="learn-panel"><h3>New evidence</h3><p>{cap.evidence}</p>
        {!foundEvidence ? <EntryForm key={topic.id+"evidence"} {...form} stage="evidence" label="How does this evidence affect your decision?" button="Save evidence review"/> :
          <><h3>Conditions have changed</h3><p>{cap.changed}</p>{!defended && <EntryForm key={topic.id+"defence"} {...form} stage="defence" label="Defend or revise your decision. What single missing fact would most change it?" button="Save decision defence"/>}</>}</section>}
      {lastAnswer && (!cap || defended) && <section className="learn-panel learn-feedback"><h2>Review your reasoning</h2><p>{topic.feedback}</p><p>{topic.verify}</p>
        <p><a href={topic.url} target="_blank" rel="noreferrer">{topic.source}</a></p>
        <EntryForm key={topic.id+"review"} {...form} stage="review" label="What did you miss or establish? Explain your decision to a worker, then name the evidence an engineer could challenge." button="Save reflection"/>
        <div className="learn-actions"><button className="btn" onClick={()=>open("course")}>Choose the next case</button><button className="btn" onClick={()=>open("journal")}>Open my journal</button></div></section>}
      {study && lastAnswer && <details className="learn-record"><summary><strong>Portfolio exercise</strong></summary><p>{study.portfolio}</p>
        <EntryForm key={topic.id+"portfolio"} {...form} stage="portfolio" label="Write your fictional record and how a second person would verify it." button="Save portfolio entry"/></details>}
    </>}
  </div>;
}
