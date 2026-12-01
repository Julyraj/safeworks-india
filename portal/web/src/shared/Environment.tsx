import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import type { Api } from "./api";
import type { Me } from "./types";
import { useI18n } from "./i18n";
import { saveBlob } from "./Investigations";
import { EntryForm, RecordDetail } from "./EnvironmentEntry";
import type { Catalog, Entry, RegisterPage, Summary } from "./EnvironmentTypes";
import { siteDate } from "./EnvironmentTypes";
import "./registers.css";

function PeriodReport({
  api,
  site,
  catalog,
  start,
  end,
}: {
  api: Api;
  site: string;
  catalog: Catalog;
  start: string;
  end: string;
}) {
  const [report, setReport] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    setReport(null);
    setError("");
    if (start && end)
      api
        .get<Summary>("/environment/summary", { siteId: site, start, end })
        .then((r) => {
          if (live) setReport(r);
        })
        .catch((e) => {
          if (live) setError(e.message);
        });
    return () => {
      live = false;
    };
  }, [api, site, start, end]);
  if (error) return <p role="alert">{error}</p>;
  if (!start || !end) return <p>Choose both dates to see the period report.</p>;
  if (!report) return <p role="status">Loading report…</p>;
  return (
    <section>
      <h2>Verified performance</h2>
      <h3>Treatment volumes (m³)</h3>
      {report.flows.length ? (
        <div className="env-scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Plant type",
                  "Shifts",
                  "Inlet",
                  "Treated",
                  "Reused",
                  "Discharged",
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.flows.map((f) => (
                <tr key={f.kind}>
                  <th>{f.kind.toUpperCase()}</th>
                  <td>{f.shifts}</td>
                  <td>{f.inflow}</td>
                  <td>{f.treated}</td>
                  <td>{f.reuse}</td>
                  <td>{f.discharge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No verified treatment logs for this period.</p>
      )}
      <h3>ESG indicators</h3>
      {report.esg.length ? (
        <ul className="reg-list">
          {report.esg.map((e) => (
            <li key={e.id}>
              <Link to={"/environment/" + e.id}>{e.fields.metric}</Link>
              <strong>
                {e.fields.amount} {catalog.metricUnits[e.fields.metric]}
              </strong>
              <span>
                {e.tag} · {e.fields.start} – {e.fields.end}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          No verified indicators for a complete reporting period within these
          dates.
        </p>
      )}
      <h3>Tagged trees on {end}</h3>
      {Object.keys(report.trees).length ? (
        <ul className="reg-list">
          {Object.entries(report.trees).map(([s, n]) => (
            <li key={s}>
              {s} <strong>{n}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p>No verified tree inventory as of this date.</p>
      )}
      <h3>Overdue or due within 30 days of {end}</h3>
      {report.due.length ? (
        <ul className="reg-list">
          {report.due.map((d) => (
            <li key={d.id}>
              <Link to={"/environment/" + d.id}>{d.tag}</Link>
              <span>{catalog.registers[d.kind].title}</span>
              <strong>
                {d.followup_on}
                {d.followup_on < end ? " · Overdue" : ""}
              </strong>
            </li>
          ))}
        </ul>
      ) : (
        <p>No due dates recorded in this window.</p>
      )}
    </section>
  );
}

export default function Environment({
  api,
  admin = false,
}: {
  api: Api;
  admin?: boolean;
}) {
  const { t, pick } = useI18n();
  const { id } = useParams();
  const nav = useNavigate();
  const [qs, setQuery] = useSearchParams();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [page, setPage] = useState<RegisterPage | null>(null);
  const [record, setRecord] = useState<Entry | null>(null);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"list" | "entry" | "summary">("list");
  const [start, setStart] = useState(() => siteDate().slice(0, 7) + "-01");
  const [end, setEnd] = useState(siteDate);
  const [state, setState] = useState("");
  const [offset, setOffset] = useState(0);
  const [version, reload] = useState(0);
  const site =
    me?.sites.find((s) => s.id === qs.get("site"))?.id ||
    me?.sites[0]?.id ||
    "";
  const selected = qs.get("kind") || "stp";
  const kind =
    catalog && Object.hasOwn(catalog.registers, selected) ? selected : "stp";
  useEffect(() => {
    let live = true;
    Promise.all([api.get<Me>("/me"), api.get<Catalog>("/environment/catalog")])
      .then(([m, c]) => {
        if (live) {
          setMe(m);
          setCatalog(c);
        }
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
    };
  }, [api, version]);
  useEffect(() => {
    let live = true;
    setRecord(null);
    setPage(null);
    setError("");
    if (id)
      api
        .get<Entry>("/environment/" + id)
        .then((r) => {
          if (live) setRecord(r);
        })
        .catch((e) => {
          if (live) setError(e.message);
        });
    else if (site)
      api
        .get<RegisterPage>("/environment", {
          siteId: site,
          kind,
          start,
          end,
          state,
          offset,
        })
        .then((r) => {
          if (live) setPage(r);
        })
        .catch((e) => {
          if (live) setError(e.message);
        });
    return () => {
      live = false;
    };
  }, [api, id, site, kind, start, end, state, offset, version]);
  const change = (sid: string, k: string) => {
    setOffset(0);
    setMode("list");
    setQuery({ site: sid, kind: k });
  };
  const ready = catalog && me;
  return (
    <main className="sw-register">
      <h1>{t("nav.environment")}</h1>
      {error && (
        <p role="alert">
          {error}{" "}
          <button className="btn" onClick={() => reload((v) => v + 1)}>
            {t("common.retry")}
          </button>
        </p>
      )}
      {!ready && !error && <p role="status">{t("common.loading")}</p>}
      {ready &&
        (id ? (
          record && (
            <RecordDetail
              key={record.id}
              api={api}
              record={record}
              catalog={catalog}
              admin={admin}
              reviewed={() => reload((v) => v + 1)}
            />
          )
        ) : !site ? (
          <p>No site assigned to this account.</p>
        ) : (
          <>
            <div className="reg-tools">
              <label>
                {t("common.site")}
                <select
                  aria-label={t("common.site")}
                  value={site}
                  onChange={(e) => change(e.target.value, kind)}
                >
                  {me.sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {pick(s.name)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("env.register")}
                <select
                  aria-label={t("env.register")}
                  value={kind}
                  onChange={(e) => change(site, e.target.value)}
                >
                  {Object.entries(catalog.registers).map(([k, r]) => (
                    <option key={k} value={k}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <nav className="env-tabs" aria-label={t("nav.environment")}>
              <button
                className="btn"
                aria-pressed={mode === "list"}
                onClick={() => setMode("list")}
              >
                {t("env.records")}
              </button>
              {page?.canWrite && (
                <button
                  className="btn"
                  aria-pressed={mode === "entry"}
                  onClick={() => setMode("entry")}
                >
                  {t("env.add")}
                </button>
              )}
              {page?.siteView && (
                <button
                  className="btn"
                  aria-pressed={mode === "summary"}
                  onClick={() => setMode("summary")}
                >
                  {t("env.summary")}
                </button>
              )}
            </nav>
            {mode !== "entry" && (
              <div className="reg-fields">
                <label>
                  From
                  <input
                    type="date"
                    value={start}
                    onChange={(e) => {
                      setStart(e.target.value);
                      setOffset(0);
                    }}
                  />
                </label>
                <label>
                  Through
                  <input
                    type="date"
                    value={end}
                    max={siteDate()}
                    onChange={(e) => {
                      setEnd(e.target.value);
                      setOffset(0);
                    }}
                  />
                </label>
                {mode === "list" && (
                  <label>
                    Review state
                    <select
                      value={state}
                      onChange={(e) => {
                        setState(e.target.value);
                        setOffset(0);
                      }}
                    >
                      <option value="">All states</option>
                      {["submitted", "verified", "returned"].map((s) => (
                        <option key={s} value={s}>
                          {t("env." + s)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}
            {mode === "entry" && page?.canWrite && (
              <EntryForm
                key={site + kind}
                api={api}
                site={site}
                kind={kind}
                catalog={catalog}
                siteView={page.siteView}
                saved={(rid) => {
                  setMode("list");
                  nav("/environment/" + rid);
                }}
              />
            )}
            {mode === "summary" && page?.siteView && (
              <PeriodReport
                api={api}
                site={site}
                catalog={catalog}
                start={start}
                end={end}
              />
            )}
            {mode === "list" && page && (
              <section>
                <h2>{catalog.registers[kind].title}</h2>
                {page.siteView && (
                  <button
                    className="btn"
                    onClick={async () => {
                      try {
                        saveBlob(
                          await api.download("/environment", {
                            siteId: site,
                            kind,
                            start,
                            end,
                            state,
                            export: true,
                          }),
                          "environment-" + kind + ".csv",
                        );
                      } catch (e) {
                        setError((e as Error).message);
                      }
                    }}
                  >
                    {t("reg.export")} (CSV)
                  </button>
                )}
                {page.rows.length ? (
                  <ul className="reg-list">
                    {page.rows.map((r) => (
                      <li key={r.id}>
                        <Link to={"/environment/" + r.id}>{r.case_no}</Link>
                        <strong>{r.tag}</strong>
                        <span>
                          {r.recorded_on} · {t("env." + r.state)}
                        </span>
                        {r.assessment && <span>{r.assessment}</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No records match these dates and review state.</p>
                )}
                {offset > 0 && (
                  <button
                    className="btn"
                    onClick={() => setOffset(offset - 50)}
                  >
                    {t("common.back")}
                  </button>
                )}
                {page.more && (
                  <button
                    className="btn"
                    onClick={() => setOffset(offset + 50)}
                  >
                    {t("common.next")}
                  </button>
                )}
              </section>
            )}
            <div className="env-links">
              <Link to={"/permits?site=" + site}>{t("nav.permits")}</Link>
              <Link to={"/site-forms?kind=sds&site=" + site}>
                Safety data sheets
              </Link>
              <Link to={admin ? "/observations" : "/report"}>
                {admin ? "Site observations" : "Report a hazard or spill"}
              </Link>
            </div>
            <details>
              <summary>Official references for India</summary>
              <ul>
                {Object.entries(catalog.references).map(([name, href]) => (
                  <li key={name}>
                    <a href={href} target="_blank" rel="noreferrer">
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          </>
        ))}
    </main>
  );
}
