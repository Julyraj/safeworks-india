import { useRef, useState } from "react";
import { uuid } from "../../storage";
import { readLocal, writeLocal, type Entry, type Submission } from "../journal";
import { OfficerDiagram } from "./OfficerDiagrams";
import { fieldNotes } from "./officerField";
import { fieldAdditions } from "./officerPlant";
import { LessonDiagram } from "./Diagrams";
import { answerOrder, questionNames, questionStages, visitTopic, type QuestionStage, type VisitLesson } from "./model";
import { lastChoice, progress } from "./progress";
import { LessonRules } from "./RuleBook";

export type Save = (entry: Submission) => Promise<void>;
export type LessonProps = { lesson: VisitLesson; notes: Entry[]; prefix: string; save: Save };

function MarkRead({ lesson, notes, save }: LessonProps) {
  const [pending, setPending] = useState(false), [notice, setNotice] = useState("");
  const request = useRef<string | null>(null), busy = useRef(false);
  const read = notes.some(note => note.stage === "read");
  async function mark() {
    if (busy.current || read) return;
    busy.current = true; setPending(true);
    request.current ??= uuid();
    try { await save({ id: request.current, topic: visitTopic(lesson.id), stage: "read", body: lesson.title, assessment: null }); }
    catch { setNotice("Your reading status could not be saved. Reconnect and try again."); }
    finally { busy.current = false; setPending(false); }
  }
  return <div className="visit-actions"><button className="btn sm" disabled={pending || read} onClick={mark}>{read ? "Marked as read" : pending ? "Saving…" : "Mark as read"}</button><span role="status">{notice}</span></div>;
}

export function LearnExample(props: LessonProps) {
  const l = props.lesson;
  return <details className="visit-example"><summary>Learn with an example</summary>
    <dl className="visit-facts"><dt>What it means</dt><dd>{l.meaning}</dd><dt>Site example</dt><dd>{l.example}</dd>
    <dt>How harm could happen</dt><dd>{l.harm}</dd></dl>
    {fieldAdditions[l.id] && <aside className="visit-note"><strong>{fieldAdditions[l.id].title}</strong><p>{fieldAdditions[l.id].text}</p></aside>}
    {fieldNotes[l.id] && (!fieldAdditions[l.id] || ["petrol","diesel","conveyor"].includes(l.id)) && <p className="visit-note">{fieldNotes[l.id]}</p>}
    <LessonDiagram topic={l.id}/><OfficerDiagram topic={l.id}/>
    <details className="visit-inset"><summary>Unsafe acts, conditions and causes</summary>
      <dl className="visit-facts"><dt>Observable act</dt><dd>{l.act}</dd><dt>Unsafe condition</dt><dd>{l.condition}</dd><dt>Ask why</dt><dd>{l.cause}</dd></dl></details>
    <details className="visit-inset"><summary>Safe practice and who can act</summary>
      <dl className="visit-facts"><dt>Before work</dt><dd>{l.before}</dd><dt>During work</dt><dd>{l.during}</dd>
      <dt>When conditions change</dt><dd>{l.change}</dd><dt>Responsible person</dt><dd>{l.authority}</dd></dl></details>
    {l.rule ? <LessonRules id={l.rule}/> : <p className="visit-note">This lesson is assessed by the site evidence and the responsible person’s checks.</p>}
    <details className="visit-inset"><summary>What to report and how to verify the fix</summary>
      <dl className="visit-facts"><dt>Example report</dt><dd>{l.report}</dd><dt>Verification before closure</dt><dd>{l.verify}</dd></dl></details>
    <MarkRead {...props}/>
  </details>;
}

function Quiz({lesson, stage, notes, prefix, save}: LessonProps & {stage: QuestionStage}) {
  const question = lesson[stage], last = lastChoice(notes, stage);
  const storageKey = prefix + visitTopic(lesson.id) + "." + stage;
  const [draft, setDraft] = useState(() => readLocal<{id:string; choice:number|null}>(storageKey, {id:uuid(), choice:null}));
  const [editing, setEditing] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState("");
  const busy = useRef(false), groupId = lesson.id + "-" + stage;
  const answered = !editing && last?.choice != null;
  function select(choice: number) {
    const next = {id:uuid(), choice}; setDraft(next); writeLocal(storageKey, next); setError("");
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy.current || draft.choice === null) return;
    busy.current = true; setPending(true);
    const [answer, feedback] = question.options[draft.choice];
    try {
      await save({id:draft.id, topic:visitTopic(lesson.id), stage, choice:draft.choice, assessment:null,
        body:[question.prompt, answer, feedback].join("\n")});
      const empty = {id:uuid(), choice:null}; setDraft(empty); writeLocal(storageKey,empty); setEditing(false);
    } catch { setError("Your answer could not be saved. Your choice is still here. Reconnect and try again."); }
    finally { busy.current = false; setPending(false); }
  }
  return <article className="visit-quiz" aria-label={questionNames[stage]}>
    <h4>{questionNames[stage]}</h4>
    {answered ? <><p>{question.prompt}</p><div className={last.choice === 0 ? "visit-feedback correct" : "visit-feedback retry"} role="status">
      <strong>{last.choice === 0 ? "Correct." : "Look again."}</strong> {question.options[last.choice!][1]}
      <p>Your choice · {question.options[last.choice!][0]}</p></div>
      <button className="btn sm" onClick={()=>setEditing(true)}>Try this question again</button></> :
    <form onSubmit={submit}><fieldset disabled={pending}><legend>{question.prompt}</legend>
      {answerOrder(groupId).map(i=><label key={i}><input type="radio" name={groupId} checked={draft.choice === i} onChange={()=>select(i)}/><span>{question.options[i][0]}</span></label>)}</fieldset>
      <button className="btn primary" disabled={pending || draft.choice === null}>{pending ? "Saving…" : "Check my answer"}</button>
      {error && <p role="alert">{error}</p>}</form>}
  </article>;
}

export function PracticeChecks(props: LessonProps) {
  const {notes} = props;
  const recognised = lastChoice(notes,"recognition"), decided = lastChoice(notes,"decision");
  // A missed detail unlocks a different scenario straight away. Earlier answers remain in the journal.
  const show = {recognition:true, decision:!!recognised, transfer:!!decided || (recognised != null && recognised.choice !== 0)};
  return <section className="visit-checks"><h3>Practise</h3>
    {questionStages.filter(stage=>show[stage]).map(stage=><Quiz key={props.lesson.id + stage} stage={stage} {...props}/>)}
    {progress(notes).demonstrated && <p className="visit-complete" role="status">Demonstrated in a scenario. Field competence requires an observed assessment by a competent supervisor.</p>}
  </section>;
}
