import { useState } from "react";
import { useLoad } from "../../shared/hooks";
import { useI18n } from "../../shared/i18n";
import { fmtDate } from "../../shared/format";
import { IconDownload, IconRefresh } from "../../shared/icons";
import { Bars, Button, Card, CardHead, ErrorCard, Field, Input, KpiTile, Select, Skeleton } from "../../shared/ui";
import { api, localCsv } from "../api";
import { PageHead } from "../components";
import { useScope } from "../scope";
import "./overview.css";

type Person = { id: string; name: string; code: string };
type Actor = "officer" | "owner" | "reporter";
type Counts = Record<string, number>;
type Overview = {
  activeUsers: number; accounts: number; elevated: number; canNameReporters: boolean;
  daily: Counts; byStatus: Counts; bySite: Counts; choices: Record<Actor, Person[]>;
};
const empty = { officer: "", owner: "", reporter: "", risk: "", type: "", status: "" };
const types = ["good_practice", "unsafe_act", "unsafe_condition", "near_miss", "accident", "injury",
  "occupational_illness", "property_damage", "environmental_event", "unclassified"];
const statuses = ["submitted", "returned", "action_assigned", "escalated", "closed", "merged", "discarded"];
const day = 86_400_000;
function period(days: number) {
  // ISO calendar math is independent of the browser's locale and UTC offset.
  const to = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
  const from = days ? new Date(Date.parse(to) - (days - 1) * day).toISOString().slice(0, 10) : to.slice(0, 8) + "01";
  return { from, to };
}

export default function ObservationOverview() {
  const { t } = useI18n();
  const { siteId, setSiteId, siteName } = useScope();
  const [range, setRange] = useState(() => period(30));
  const [filters, setFilters] = useState(empty);
  const [scope, setScope] = useState(siteId);
  // Never carry an individual's filter into another site or date window.
  if (scope !== siteId) { setScope(siteId); setFilters(empty); }
  const changeDates = (dates: typeof range) => {
    setRange(dates);
    setFilters(f => ({ ...f, officer: "", owner: "", reporter: "" }));
  };
  const duration = (Date.parse(range.to) - Date.parse(range.from)) / day;
  const valid = duration >= 0 && duration < 366;
  const query = { siteIds: siteId, ...range, ...filters };
  const key = JSON.stringify(query);
  const state = useLoad(async () => valid ? {
    key, scope: siteId, ...range, result: await api.get<Overview>("/dashboard/observations", query)
  } : null, [key, valid]);
  const current = state.data;
  const directory = current && current.scope === siteId && current.from === range.from && current.to === range.to
    ? current.result : null;
  const d = current?.key === key && !state.error && valid ? current.result : null;
  const daily = Object.entries(d?.daily ?? {});
  const total = daily.reduce((n, [, count]) => n + count, 0);
  const sites = Object.entries(d?.bySite ?? {}).sort((a, b) => b[1] - a[1]);
  const siteLabel = siteId ? siteName(siteId) : t("top.allSites");
  const update = (field: keyof typeof empty, value: string) => setFilters(f => ({ ...f, [field]: value }));
  const person = (p: Person) => p.code && p.name !== p.code ? p.name + " · " + p.code : p.name;
  const picker = (field: Actor, title: string) => (
    <Field label={t(title)}>
      <Select value={filters[field]} disabled={!directory} onChange={e => update(field, e.target.value)}>
        <option value="">{t("common.all")}</option>
        {field === "officer" && <option value="pending">{t("overview.unreviewed")}</option>}
        {directory?.choices[field].map(p => <option key={p.id} value={p.id}>{person(p)}</option>)}
      </Select>
    </Field>
  );
  const select = (field: "type" | "risk" | "status", title: string, values: string[], prefix: string) => (
    <Field label={t(title)}>
      <Select value={filters[field]} onChange={e => update(field, e.target.value)}>
        <option value="">{t("common.all")}</option>
        {values.map(v => <option key={v} value={v}>{t(prefix + v)}</option>)}
      </Select>
    </Field>
  );
  const download = () => {
    if (!d) return;
    const actor = (k: Actor) => {
      const selected = d.choices[k].find(p => p.id === filters[k]);
      return selected ? person(selected) : filters[k];
    };
    const safe = (s: string) => /^\s*[=+@-]/.test(s) ? "'" + s : s;
    localCsv(daily.map(([date, observations]) => ({
      date_IST: date, observations, site: safe(siteLabel), sites: sites.length, active_users: d.activeUsers,
      accounts: d.accounts, reviewing_officer: safe(actor("officer")), action_owner: safe(actor("owner")),
      ...(d.canNameReporters ? { reporter: safe(actor("reporter")) } : {}),
      type: filters.type, status: filters.status, risk: filters.risk,
    })), "observations-" + range.from + "-" + range.to + ".csv");
  };

  return <section className="daily-overview">
    <PageHead title={t("overview.daily")} sub={siteLabel + " · " + t("overview.received")} tools={<>
      <Button size="sm" onClick={state.reload} disabled={!valid || state.loading}><IconRefresh />{t("attention.refresh")}</Button>
      <Button size="sm" variant="primary" onClick={download} disabled={!d || state.loading}><IconDownload />{t("common.export")}</Button>
    </>} />
    <div className="overview-window">
      <div className="period-buttons">
        {([ [1,"common.today"], [7,"overview.week"], [30,"overview.month"], [0,"overview.calendar"] ] as const).map(([days, label]) => {
          const r = period(days);
          return <button key={days} aria-pressed={r.from === range.from && r.to === range.to}
            onClick={() => changeDates(r)}>{t(label)}</button>;
        })}
      </div>
      {(["from","to"] as const).map(k => <Field key={k} label={t("reg." + k)}>
        <Input type="date" value={range[k]} onChange={e => changeDates({ ...range, [k]: e.target.value })} />
      </Field>)}
      <Button size="sm" variant="ghost" onClick={() => {setRange(period(30)); setFilters(empty); setSiteId("");}}>
        {t("common.clearFilters")}
      </Button>
    </div>
    {!valid && <p role="alert">{t("overview.invalid")}</p>}
    <div className="overview-filters">
      {picker("officer","overview.officer")}
      {picker("owner","overview.owner")}
      {directory?.canNameReporters && picker("reporter","role.reporter")}
      {select("type","obs.type",types,"type.")}
      {select("status","common.status",statuses,"obs.status.")}
      {select("risk","common.risk",["low","moderate","high","extreme"],"band.")}
    </div>
    {valid && state.error ? <ErrorCard error={state.error} onRetry={state.reload} /> : null}
    {valid && !d && !state.error && <Skeleton block />}
    {d && <>
      <div className="kpis" aria-live="polite">
        <KpiTile label={t("overview.sites")} value={sites.length} n={t("overview.current")} />
        <KpiTile label={t("overview.users")} value={d.accounts} n={t("overview.active",{n:d.activeUsers})} />
        <KpiTile label={t("nav.observations")} value={total} n={t("common.days",{count:daily.length})} />
        <KpiTile label={t("overview.queue")} value={(d.byStatus.submitted || 0) + (d.byStatus.returned || 0)} />
        <KpiTile label={t("obs.status.closed")} value={d.byStatus.closed || 0} tone="green" />
        <KpiTile label={t("overview.high")} value={d.elevated} tone={d.elevated ? "red" : undefined} />
      </div>
      {!total && <p role="status">{t("dash.noData")} · {t("dash.noDataHint")}</p>}
      <div className="overview-panels">
        <DailyChart rows={daily} />
        <Card>
          <CardHead title={t("overview.bySite")} />
          <div className="overview-sites">{sites.map(([id,n]) =>
            <button key={id} onClick={() => setSiteId(siteId ? "" : id)} title={siteId ? t("top.allSites") : siteName(id)}>
              <span>{siteName(id)}</span><b>{n}</b>
              <span className="overview-track"><span style={{width: (total ? 100*n/total : 0)+"%"}} /></span>
            </button>)}</div>
        </Card>
      </div>
      <Card><CardHead title={t("common.status")} />
        {total ? <Bars rows={statuses.filter(k => d.byStatus[k]).map(k => ({label:t("obs.status."+k), n:d.byStatus[k]}))} />
          : <span className="muted">{t("dash.noData")}</span>}
      </Card>
      <p className="small muted">{t("overview.note")}</p>
    </>}
  </section>;
}

function DailyChart({rows}: {rows:[string,number][]}) {
  const { t, lang } = useI18n();
  const [table, setTable] = useState(false);
  const [focus, setFocus] = useState<string>();
  const peak = Math.max(1, ...rows.map(r => r[1]));
  const selected = rows.find(([date]) => date === focus) ?? rows[rows.length-1];
  return <Card>
    <CardHead title={t("overview.trend")} action={<Button size="sm" onClick={() => setTable(!table)}>
      {t(table ? "overview.chart" : "overview.table")}</Button>} />
    {table ? <div className="overview-table"><table className="table">
      <thead><tr><th>{t("common.date")} (IST)</th><th className="num">{t("nav.observations")}</th></tr></thead>
      <tbody>{rows.map(([date,n]) => <tr key={date}><td>{fmtDate(date,lang)}</td><td className="num">{n}</td></tr>)}</tbody>
    </table></div> : <>
      <div className="trend-readout" aria-live="polite">{fmtDate(selected[0],lang)} <b>{selected[1]}</b></div>
      <div className="trend-scroll">
        <div className={"trend-plot" + (rows.length > 14 ? " many-days" : "")} style={{minWidth:rows.length > 31 ? rows.length * 22 : 0}}>
          {rows.map(([date,n],i) => <button key={date} aria-label={fmtDate(date,lang)+" · "+n}
            onClick={() => setFocus(date)} onFocus={() => setFocus(date)} onMouseEnter={() => setFocus(date)}
            aria-pressed={date === selected[0]}>
            <span className="trend-bar" style={{height: (n/peak*100)+"%"}}>
              <b>{n}</b>
            </span>
            <span className="trend-date">{rows.length<=7 ? date.slice(8)+"/"+date.slice(5,7) :
              i%3===0 ? date.slice(8) : ""}</span>
          </button>)}
        </div>
      </div>
      <div className="trend-bounds">{fmtDate(rows[0][0],lang)} – {fmtDate(rows[rows.length-1][0],lang)}</div>
    </>}
  </Card>;
}
