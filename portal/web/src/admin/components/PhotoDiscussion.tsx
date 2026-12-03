import { useState } from "react";
import { useI18n } from "../../shared/i18n";
import { useLoad } from "../../shared/hooks";
import { fmtDateTime } from "../../shared/format";
import { uuid } from "../../shared/storage";
import { Button, ErrorCard, Lightbox, Skeleton, Textarea, useToast } from "../../shared/ui";
import { api, errMessage } from "../api";
import { useAuth } from "../auth";

type Photo = {
  id: string; url: string; after: boolean;
  comments: { id: string; author: string; body: string; createdAt: string }[];
};

export function ReviewPhotos({ obsId, siteId }: { obsId: string; siteId: string }) {
  const { t } = useI18n();
  const { me } = useAuth();
  const [open, setOpen] = useState(false);
  if (!me?.roles.some((r) => ["site_manager", "hse_manager", "site_safety_officer"].includes(r.role)
    && (!r.siteId || r.siteId === siteId))) return null;
  return <div className="stack">
    <div><Button aria-expanded={open} onClick={() => setOpen(!open)}>
      {t("review.photos")} <span aria-hidden="true">{open ? "−" : "+"}</span>
    </Button></div>
    {open && <Threads obsId={obsId} />}
  </div>;
}

function Threads({ obsId }: { obsId: string }) {
  const { t } = useI18n();
  const path = "/observation-review/" + obsId + "/photos";
  const { data, error, reload } = useLoad(() => api.get<Photo[]>(path), [path]);
  if (error) return <ErrorCard error={error} onRetry={reload} />;
  if (!data) return <Skeleton lines={3} />;
  if (!data.length) return <div className="muted">{t("review.noPhotos")}</div>;
  return <>{data.map((p) => <Thread key={p.id} photo={p} path={path} reload={reload} />)}</>;
}

function Thread({ photo, path, reload }: { photo: Photo; path: string; reload: () => void }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const [zoom, setZoom] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState({ body: "", id: "" });
  const caption = t(photo.after ? "act.after" : "act.before");
  const src = api.file(photo.url);
  async function submit() {
    if (!draft.body.trim() || busy) return;
    setBusy(true);
    try {
      await api.post(path + "/" + photo.id + "/comments", { clientUuid: draft.id, body: draft.body.trim() });
      setDraft({ body: "", id: "" });
      reload();
    } catch (e) { toast.error(errMessage(e)); }
    finally { setBusy(false); }
  }
  return <section className="photo-talk">
    <div>
      <div className="small muted">{caption}</div>
      <button type="button" className="review-image" onClick={() => setZoom(true)}>
        <img loading="lazy" src={src} alt={caption} />
      </button>
    </div>
    <div className="stack">
      <strong>{t("review.photos")} ({photo.comments.length})</strong>
      <div aria-live="polite" className="review-comments">
        {photo.comments.map((c) => <div key={c.id} className="review-note">
          <strong>{c.author}</strong> <span className="small muted">{fmtDateTime(c.createdAt, lang)}</span>
          <div style={{ whiteSpace: "pre-wrap" }}>{c.body}</div>
        </div>)}
      </div>
      <Textarea rows={2} maxLength={1000} aria-label={t("obs.addComment")} placeholder={t("obs.addComment")}
        disabled={busy} value={draft.body} onChange={(e) => setDraft({ body: e.target.value, id: uuid() })} />
      <div><Button variant="primary" loading={busy} disabled={busy || !draft.body.trim()} onClick={submit}>{t("obs.comment")}</Button></div>
    </div>
    {zoom && <Lightbox src={src} caption={caption} onClose={() => setZoom(false)} />}
  </section>;
}
