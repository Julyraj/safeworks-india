import { useState } from "react";
import { rules, type Rule } from "./rules";

export const rulesFor = (id: string) => id ? rules.filter(rule => rule.id === id || rule.id.startsWith(id + "-")) : [];

export const reviewLabel=(rule:Rule)=>rule.status==="Site-specific review"?"Site-specific verification required":rule.status;

function Source({rule}: {rule: Rule}) {
  return <a href={rule.url} target="_blank" rel="noreferrer">{rule.provision}</a>;
}

function RuleCard({rule}: {rule: Rule}) {
  return <article className="visit-rule">
    <header><h3>{rule.title}</h3><span className="visit-status">{reviewLabel(rule)}</span></header>
    <p className="visit-value">{rule.value}</p><p>{rule.scope}</p>
    <details><summary>Measurement, source and site checks</summary>
      <dl className="visit-facts">
        <dt>How to check</dt><dd>{rule.method}</dd>
        <dt>Source type and jurisdiction</dt><dd>{rule.authority}</dd>
        <dt>Document and provision</dt><dd><Source rule={rule}/></dd>
        <dt>Edition or effective date</dt><dd>{rule.edition}</dd>
        <dt>Source checked</dt><dd>{rule.checked}</dd>
        <dt>What to get on site</dt><dd>{rule.obtain}</dd>
      </dl>
    </details>
  </article>;
}

export function LessonRules({id}: {id: string}) {
  const relevant = rulesFor(id);
  return relevant.length ? <details className="visit-inset"><summary>Rule or measurement</summary>
    {relevant.map(rule => <RuleCard key={rule.id} rule={rule}/>)}</details> : null;
}

export function RuleBook({initialRule = ""}: {initialRule?:string}) {
  const [query, setQuery] = useState(""), [status, setStatus] = useState("");
  const [family, setFamily] = useState(initialRule);
  const available = family ? rulesFor(family) : rules;
  const result = available.filter(rule => (!status || rule.status === status) &&
    [rule.id, rule.title, rule.value, rule.scope, rule.provision, rule.method, rule.authority, rule.edition, rule.obtain].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <section aria-label="Rules and Numbers"><h2>Rules and Numbers</h2>
    <p>Start with the task and the place. Each source gives its scope and the information to check before using its figures on your site.</p>
    {family && <button className="visit-link" onClick={()=>setFamily("")}>Show all rule families</button>}
    <div className="visit-filters"><label>Find a rule<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Noise, lux, fuel or height"/></label>
    <label>Review status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All sources</option><option>Verified example</option><option value="Site-specific review">Site-specific verification required</option></select></label></div>
    <p className="visit-result" role="status">{result.length} {result.length === 1 ? "reference" : "references"}</p>
    {result.map(rule=><RuleCard key={rule.id} rule={rule}/>)}
    {!result.length && <p>Try a broader term or select all sources.</p>}
  </section>;
}
