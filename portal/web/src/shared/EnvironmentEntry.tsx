import { useState } from "react";
import { Link } from "react-router-dom";
import type { Api } from "./api";
import type { Catalog, Entry } from "./EnvironmentTypes";
import { siteDate } from "./EnvironmentTypes";
import { readFile, saveBlob } from "./Investigations";
import { useI18n } from "./i18n";

function LinksInput() {
  return (
    <div className="reg-fields">
      <label>
        Work permit number
        <input name="permit" maxLength={100} />
      </label>
      <label>
        Observation number
        <input name="observation" maxLength={100} />
      </label>
      <label>
        Corrective action number
        <input name="action" maxLength={100} />
      </label>
    </div>
  );
}
function links(data: FormData) {
  return Object.fromEntries(
    ["permit", "observation", "action"].map((key) => [
      key,
      String(data.get(key) || "").trim(),
    ]),
  );
}

export function EntryForm({
  api,
  site,
  kind,
  catalog,
  siteView,
  saved,
}: {
  api: Api;
  site: string;
  kind: string;
  catalog: Catalog;
  siteView: boolean;
  saved: (id: string) => void;
}) {
  const { t } = useI18n();
  const def = catalog.registers[kind];
  const [client] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [metric, setMetric] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setError("");
        try {
          const file = f.get("evidence") as File | null;
          const fields = Object.fromEntries(
            def.fields.map((field) => [
              field.key,
              String(f.get("value-" + field.key) || ""),
            ]),
          );
          const record = await api.post<{ id: string }>("/environment", {
            siteId: site,
            clientId: client,
            kind,
            tag: f.get("tag"),
            recordedOn: f.get("recorded"),
            fields,
            notes: f.get("notes"),
            links: links(f),
            evidence: await readFile(file?.size ? file : null),
          });
          saved(record.id);
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2>{def.title}</h2>
      <div className="reg-fields">
        <label>
          {def.tagLabel}
          <input name="tag" maxLength={220} required />
        </label>
        <label>
          Record date
          <input
            name="recorded"
            type="date"
            required
            defaultValue={siteDate()}
            max={siteDate()}
          />
        </label>
        {def.fields.map((field) => {
          const numeric = ["number", "quantity", "count"].includes(field.type);
          return (
            <label key={field.key}>
              {field.label}
              {kind === "esg" && field.key === "amount" && metric
                ? " (" + catalog.metricUnits[metric] + ")"
                : ""}
              {field.required ? "" : " (optional)"}
              {field.type === "select" ? (
                <select
                  aria-label={field.label}
                  name={"value-" + field.key}
                  required={field.required}
                  defaultValue=""
                  onChange={(e) => {
                    if (field.key === "metric") setMetric(e.target.value);
                  }}
                >
                  <option value="">Select…</option>
                  {field.choices.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              ) : (
                <input
                  name={"value-" + field.key}
                  type={
                    numeric ? "number" : field.type === "date" ? "date" : "text"
                  }
                  min={
                    ["quantity", "count"].includes(field.type) ? 0 : undefined
                  }
                  step={
                    numeric ? (field.type === "count" ? 1 : "any") : undefined
                  }
                  maxLength={2000}
                  required={field.required}
                />
              )}
            </label>
          );
        })}
      </div>
      <label>
        Notes (optional)
        <textarea name="notes" maxLength={2000} />
      </label>
      <label>
        Evidence · PDF, JPEG or PNG up to 4 MB
        <input
          type="file"
          name="evidence"
          accept="application/pdf,image/jpeg,image/png"
        />
      </label>
      {siteView && (
        <details>
          <summary>Link existing site records</summary>
          <LinksInput />
        </details>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="btn primary" disabled={busy}>
        {t("env.submit")}
      </button>
    </form>
  );
}

export function RecordDetail({
  api,
  record,
  catalog,
  admin,
  reviewed,
}: {
  api: Api;
  record: Entry;
  catalog: Catalog;
  admin: boolean;
  reviewed: () => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { t } = useI18n();
  const def = catalog.registers[record.kind];
  const path = "/environment/" + record.id;
  return (
    <>
      <Link to={"/environment?site=" + record.site_id + "&kind=" + record.kind}>
        {t("env.back")}
      </Link>
      <section className="reg-print">
        <h2>
          {record.case_no} · {def.title}
        </h2>
        <p>
          {def.tagLabel} · <strong>{record.tag}</strong> · {record.recorded_on}{" "}
          · {t("env." + record.state)}
        </p>
        {record.assessment && (
          <p className="env-assessment">{record.assessment}</p>
        )}
        <dl className="env-values">
          {def.fields
            .filter((f) => record.fields[f.key] !== undefined)
            .map((f) => (
              <div key={f.key}>
                <dt>{f.label}</dt>
                <dd>
                  {record.fields[f.key]}
                  {record.kind === "esg" && f.key === "amount"
                    ? " " + catalog.metricUnits[record.fields.metric]
                    : ""}
                </dd>
              </div>
            ))}
        </dl>
        {record.notes && <p>{record.notes}</p>}
        <p>Recorded by {record.author_name}</p>
        {record.reviewed_at && (
          <p>
            Reviewed by {record.reviewer_name} ·{" "}
            {record.reviewed_at.slice(0, 10)} · {record.review_note}
          </p>
        )}
        {record.state === "returned" && (
          <p>
            Submit a corrected entry with the same tag and include this record
            number in the notes.
          </p>
        )}
        {record.filename && (
          <button
            type="button"
            className="btn"
            onClick={async () => {
              try {
                saveBlob(
                  await api.download(path + "/attachment"),
                  record.filename!,
                );
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            {record.filename}
          </button>
        )}
        {record.sha256 && (
          <p>
            SHA-256 <code>{record.sha256}</code>
          </p>
        )}
        <div className="env-links">
          {record.permit_id && (
            <Link to={"/permits/" + record.permit_id}>{record.permit}</Link>
          )}
          {record.observation_id && (
            <Link
              to={(admin ? "/observations/" : "/o/") + record.observation_id}
            >
              {record.observation}
            </Link>
          )}
          {record.action_id && (
            <Link to={(admin ? "/actions/" : "/a/") + record.action_id}>
              {record.action}
            </Link>
          )}
        </div>
      </section>
      {record.canReview && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const f = new FormData(e.currentTarget);
            setBusy(true);
            setError("");
            try {
              await api.post(path + "/review", {
                decision: f.get("decision"),
                note: f.get("note"),
                links: links(f),
              });
              reviewed();
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2>{t("env.review")}</h2>
          <p>
            Link an observation or corrective action when verifying an
            exceedance, release or fire system impairment.
          </p>
          <LinksInput />
          <label>
            Decision
            <select
              aria-label="Decision"
              name="decision"
              defaultValue=""
              required
            >
              <option value="">Select…</option>
              <option value="verified">Verify record</option>
              <option value="returned">Return for correction</option>
            </select>
          </label>
          <label>
            Review note
            <input name="note" required maxLength={220} />
          </label>
          <button className="btn primary" disabled={busy}>
            {t("common.save")}
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
