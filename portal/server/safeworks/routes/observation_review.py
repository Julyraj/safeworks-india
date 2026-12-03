"""Site observation feed and per-photo discussions shared with safety reviewers."""
from fastapi import APIRouter, Depends, Request

from .. import db
from ..audit import audit
from ..auth import require_user
from ..errors import bad_request, forbidden, not_found
from ..http import JSON, json_body, page_params, uuid_param
from ..rbac import AuthUser
from ..schemas import CommentBody, parse
from ..security import signed_file_url
from ..views import paged

router = APIRouter(prefix="/api/v1/observation-review")
review_user = require_user("admin", allow_site_manager=True)


def _sites(user: AuthUser) -> list[str]:
    allowed = [s for s in user.sites_in_scope()
               if user.roles_at(s) & {"site_manager", "site_safety_officer", "hse_manager"}]
    if not allowed:
        raise forbidden()
    return allowed


@router.get("")
async def reports(request: Request, user: AuthUser = Depends(review_user)):
    sites = _sites(user)
    q = request.query_params
    if q.get("siteId"):
        site = uuid_param(q["siteId"])
        if site not in sites:
            raise not_found()
        sites = [site]
    page, size = page_params(request, 20, 50)
    args = [user.org_id, sites, q.get("status", ""), q.get("q", "").strip()[:120]]
    where = """o.org_id=$1 and o.site_id=any($2::uuid[]) and ($3::text='' or o.status=$3)
               and ($4::text='' or o.case_no ilike '%'||$4||'%' or o.description ilike '%'||$4||'%')"""
    n = await db.one(f"select count(*) as total from observations o where {where}", args)
    rows = await db.q(f"""select o.id, o.case_no as "caseNo", o.site_id as "siteId", o.type, o.description,
                       o.status, o.received_at as "receivedAt", o.risk_band as "riskBand", ar.name_i18n as area
                       from observations o left join areas ar on ar.id=o.area_id and ar.site_id=o.site_id
                       where {where} order by o.received_at desc, o.id limit $5 offset $6""",
                      [*args, size, (page-1)*size])
    return JSON(paged(rows, n["total"], page, size))


async def _photos(conn, user, obs_id):
    # Resolve both original and correction evidence through the parent observation.
    # Never serve action photos from unrelated sources or other sites.
    obs = await db.one("""select id,site_id from observations
                           where id=$1 and org_id=$2 and site_id=any($3::uuid[])""",
                       [uuid_param(obs_id), user.org_id, _sites(user)], conn)
    if not obs:
        raise not_found()
    photos = await db.q("""
        select m.id, m.storage_key, m.owner_type, m.purpose, m.received_at
          from media m where m.org_id=$1 and m.kind='photo'
           and m.upload_status in ('uploaded','verified') and not m.redacted
           and ((m.owner_type='observation' and m.owner_id=$2)
                or (m.owner_type='action_event' and m.purpose='after' and m.owner_id in
                    (select e.client_uuid from action_events e join actions a on a.id=e.action_id
                     where a.org_id=$1 and a.site_id=$3 and a.source_type='observation' and a.source_id=$2)))
          order by m.received_at, m.id""", [user.org_id, obs["id"], obs["site_id"]], conn)
    return obs, photos


@router.get("/{obs_id}/photos")
async def threads(obs_id: str, user: AuthUser = Depends(review_user)):
    obs, photos = await _photos(None, user, obs_id)
    grouped = {p["id"]: {"id": p["id"], "url": signed_file_url(p["storage_key"]),
                         "after": p["owner_type"] == "action_event" or p["purpose"] == "after",
                         "comments": []} for p in photos}
    if grouped:
        rows = await db.q("""
            select c.id,c.media_id,c.body,c.created_at as "createdAt",coalesce(p.full_name,'Site team') as author
              from observation_photo_comments c join users u on u.id=c.author_id and u.org_id=$1
              left join people p on p.id=u.person_id and p.org_id=$1
              where c.observation_id=$2 and c.media_id=any($3::uuid[])
              order by c.created_at,c.id""", [user.org_id, obs["id"], list(grouped)])
        for row in rows:
            grouped[row.pop("media_id")]["comments"].append(row)
    return JSON(list(grouped.values()), headers={"Cache-Control": "private, no-store"})


@router.post("/{obs_id}/photos/{media_id}/comments")
async def comment(obs_id: str, media_id: str, request: Request, user: AuthUser = Depends(review_user)):
    inp = parse(CommentBody, await json_body(request))
    if not 1 <= len(inp.body.strip()) <= 1000:
        raise bad_request("Enter a comment of 1 to 1000 characters.")
    mid = uuid_param(media_id)
    async with db.tx() as c:
        obs, photos = await _photos(c, user, obs_id)
        if not any(p["id"] == mid for p in photos):
            raise not_found()
        row = await db.one("""insert into observation_photo_comments
            (observation_id, media_id, author_id, client_uuid, body) values ($1,$2,$3,$4,$5)
            on conflict (author_id, client_uuid) do nothing returning id""",
            [obs["id"], mid, user.id, inp.client_uuid, inp.body.strip()], c)
        if row:
            await audit(c, org_id=user.org_id, actor=user, action="create", record_type="comment",
                        record_id=row["id"], site_id=obs["site_id"],
                        changes={"observationId": obs["id"], "mediaId": mid})
        else:
            row = await db.one("""select id from observation_photo_comments
                                  where author_id=$1 and client_uuid=$2 and media_id=$3
                                  and observation_id=$4 and body=$5""",
                               [user.id, inp.client_uuid, mid, obs["id"], inp.body.strip()], c)
            if not row:
                raise bad_request("This comment reference has already been used.")
    return JSON({"id": row["id"]})
