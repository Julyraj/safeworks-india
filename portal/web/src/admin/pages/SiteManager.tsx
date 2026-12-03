import { useState } from "react";
import { useI18n, LANG_NAMES, LANGS } from "../../shared/i18n";
import { useDebounced, useLoad } from "../../shared/hooks";
import { fmtDateTime } from "../../shared/format";
import type { Band, I18n, Lang, ObservationStatus, Paged } from "../../shared/types";
import { BandPill, Button, EmptyState, ErrorCard, Input, Pagination, Pill, Select, Skeleton } from "../../shared/ui";
import { api } from "../api";
import { useAuth } from "../auth";
import { ReviewPhotos } from "../components/PhotoDiscussion";

interface Report {
  id: string; siteId: string; caseNo: string; type: string; status: ObservationStatus;
  riskBand: Band | null; description: string; receivedAt: string; area: I18n | null;
}
const statuses: ObservationStatus[] = ["submitted", "returned", "action_assigned", "escalated", "closed", "merged", "discarded"];

export default function SiteManager() {
  const { me, logout } = useAuth();
  const { t, pick, lang, setLang } = useI18n();
  const site = me?.sites[0];
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search.trim());
  const { data, loading, error, reload } = useLoad(
    () => api.get<Paged<Report>>("/observation-review", { page, pageSize: 15, status, q }),
    [page, status, q],
  );
  return <>
    <header className="review-top">
      <div className="review-wrap row between">
        <div className="row"><strong>SafeWorks</strong><span>{t("role.site_manager")}</span></div>
        <div className="row"><span>{me?.name}</span>
          <Select aria-label={t("common.language")} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            {LANGS.map((l) => <option key={l} value={l}>{LANG_NAMES[l]}</option>)}
          </Select>
          <Button size="sm" onClick={() => logout()}>{t("common.signOut")}</Button>
        </div>
      </div>
    </header>
    <main className="review-wrap stack review-main">
      <div>
        {site && <strong>{site.code} · {pick(site.name)}</strong>}
        <h1>{t("nav.observations")} {data && <span className="muted">({data.total})</span>}</h1>
        <div className="muted">{t("review.scope")}</div>
      </div>
      <div className="review-tools">
        <Input type="search" value={search} aria-label={t("common.search")} placeholder={t("common.search")}
          maxLength={120} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <Select aria-label={t("common.status")} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">{t("common.status")} · {t("common.all")}</option>
          {statuses.map((s) => <option key={s} value={s}>{t("obs.status." + s)}</option>)}
        </Select>
        <Button onClick={reload} disabled={loading}>{t("attention.refresh")}</Button>
      </div>
      {error ? <ErrorCard error={error} onRetry={reload} /> : loading || !data ? <Skeleton lines={6} /> : <>
        {!data.items.length && <EmptyState title={t("obs.empty")} />}
        {data.items.map((r) => <article className="card stack" key={r.id}>
          <div className="row between">
            <div className="row"><strong>{r.caseNo}</strong>
              <Pill tone={r.status === "closed" ? "green" : r.status === "escalated" ? "red" : "blue"}>{t("obs.status." + r.status)}</Pill>
              {r.riskBand && <BandPill band={r.riskBand} />}
            </div>
            <time className="muted small" dateTime={r.receivedAt}>{fmtDateTime(r.receivedAt, lang)}</time>
          </div>
          <div><strong>{t("type." + r.type)}</strong>{r.area && " · " + pick(r.area)}</div>
          <div style={{ whiteSpace: "pre-wrap" }}>{r.description}</div>
          <ReviewPhotos obsId={r.id} siteId={r.siteId} />
        </article>)}
        <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={(p) => { setPage(p); window.scrollTo(0, 0); }} />
      </>}
    </main>
  </>;
}
