"""Site environmental operations, evidence review and period reporting."""

import hashlib
import json
from datetime import date, datetime, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, Query
from pydantic import Field

from .. import db
from ..audit import audit
from ..auth import require_user
from ..environment import METRICS, REFERENCES, REGISTERS, followup_date, validate_values
from ..errors import bad_request, conflict, forbidden, not_found
from ..http import JSON, csv_response, uuid_param
from ..numbers import next_case_no
from ..permit_rules import Text
from ..pilot_files import EvidenceFile, download_file
from ..rbac import AuthUser, require_scope, require_site_view, require_writer
from ..schemas import In, Str2000, UuidStr
from ..workflow.common import get_site
from .incidents import PRIVATE
from .permits import site_lock

router = APIRouter(prefix="/api/v1/environment")
State = Literal["submitted", "verified", "returned"]


class Links(In):
    permit: str = Field(default="", max_length=100)
    observation: str = Field(default="", max_length=100)
    action: str = Field(default="", max_length=100)


class Entry(In):
    site_id: UuidStr
    client_id: UuidStr
    kind: Text
    tag: Text
    recorded_on: date
    fields: dict[str, Str2000] = Field(max_length=32)
    notes: Str2000 = ""
    evidence: EvidenceFile | None = None
    links: Links = Field(default_factory=Links)


class Review(In):
    decision: Literal["verified", "returned"]
    note: Text
    links: Links = Field(default_factory=Links)


SELECT = """
select e.id,e.site_id,e.case_no,e.kind,e.tag,e.recorded_on,e.state,e.assessment,e.followup_on,
       e.fields,e.notes,e.author,e.created_at,e.reviewed_by,e.reviewed_at,e.review_note,
       u.employee_code as author_name,reviewer.employee_code as reviewer_name,
       e.evidence->>'name' as filename,e.evidence->>'sha256' as sha256,
       p.case_no as permit,o.case_no as observation,a.case_no as action,
       e.permit_id,e.observation_id,e.action_id
from environment_records e join users u on u.id=e.author left join users reviewer on reviewer.id=e.reviewed_by
left join work_permits p on p.id=e.permit_id left join observations o on o.id=e.observation_id
left join actions a on a.id=e.action_id
"""


def today():
    return datetime.now(db.TZ).date()


def interval(start, end):
    if start and end and start > end:
        raise bad_request("The start date follows the end date.")


@router.get("/catalog")
async def catalog(user: AuthUser = Depends(require_user())):
    return JSON({"registers": REGISTERS, "metricUnits": METRICS, "references": REFERENCES}, headers=PRIVATE)


async def resolve_links(c, user, site, links):
    if any(links.model_dump().values()) and not user.can_view_site(site):
        raise forbidden()
    result = {}
    for key, table in (("permit", "work_permits"), ("observation", "observations"), ("action", "actions")):
        value = getattr(links, key)
        result[key] = None
        if value:
            row = await db.one(f"select id from {table} where site_id=$1 and case_no=$2", [site, value.upper()], c)
            if not row:
                raise bad_request("No matching " + key + " at this site.")
            result[key] = row["id"]
    return result


@router.post("")
async def create(body: Entry, user: AuthUser = Depends(require_user())):
    require_scope(user, body.site_id)
    require_writer(user)
    if body.recorded_on > today():
        raise bad_request("The record date is in the future.")
    try:
        values, assessment = validate_values(body.kind, body.fields, body.recorded_on)
    except ValueError as e:
        raise bad_request(str(e)) from e
    proof = body.evidence.verified() if body.evidence else None
    digest = hashlib.sha256(json.dumps(body.model_dump(mode="json"), sort_keys=True).encode()).hexdigest()
    async with db.tx() as c:
        await site_lock(c, body.site_id)
        previous = await db.one(
            "select id,case_no,request_hash from environment_records where site_id=$1 and author=$2 and client_id=$3",
            [body.site_id, user.id, body.client_id],
            c,
        )
        if previous:
            if previous.pop("request_hash") != digest:
                raise conflict("This submission identifier belongs to different values.")
            return JSON(previous, headers=PRIVATE)
        links = await resolve_links(c, user, body.site_id, body.links)
        case = await next_case_no(c, (await get_site(c, body.site_id))["code"], "ENV")
        record = await db.one(
            """insert into environment_records (site_id,author,client_id,request_hash,case_no,kind,tag,recorded_on,
               fields,notes,assessment,followup_on,evidence,permit_id,observation_id,action_id)
               values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) returning id,case_no""",
            [
                body.site_id,
                user.id,
                body.client_id,
                digest,
                case,
                body.kind,
                body.tag,
                body.recorded_on,
                values,
                body.notes,
                assessment,
                followup_date(body.kind, values),
                proof,
                links["permit"],
                links["observation"],
                links["action"],
            ],
            c,
        )
        await audit(
            c,
            org_id=user.org_id,
            actor=user,
            action="create",
            site_id=body.site_id,
            record_type="environment",
            record_id=record["id"],
            changes={"register": body.kind, "requestHash": digest, "assessment": assessment},
        )
    return JSON(record, headers=PRIVATE)


def public_row(r, user):
    if not user.can_view_site(r["site_id"]):
        for key in ("permit", "observation", "action"):
            r.pop(key, None)
            r.pop(key + "_id", None)
    r["canReview"] = r["state"] == "submitted" and r["author"] != user.id and user.can_verify(r["site_id"])
    return r


@router.get("")
async def records(
    siteId: str,
    kind: str,
    start: date | None = None,
    end: date | None = None,
    state: State | None = None,
    offset: int = Query(0, ge=0),
    export: bool = False,
    user: AuthUser = Depends(require_user()),
):
    site = uuid_param(siteId)
    require_scope(user, site)
    interval(start, end)
    if kind not in REGISTERS:
        raise bad_request("Choose a register.")
    if export:
        require_site_view(user, site)
    sql = (
        SELECT
        + """ where e.site_id=$1 and e.kind=$2 and ($3 or e.author=$4)
        and ($5::date is null or e.recorded_on >= $5) and ($6::date is null or e.recorded_on <= $6)
        and ($7::text is null or e.state=$7) order by e.recorded_on desc,e.created_at desc,e.id"""
    )
    args = [site, kind, user.can_view_site(site), user.id, start, end, state]
    if export:
        rows = await db.q(sql, args)
        async with db.tx() as c:
            await audit(
                c,
                org_id=user.org_id,
                actor=user,
                action="export",
                site_id=site,
                record_type="environment",
                changes={"register": kind, "rows": len(rows)},
            )
        fields = REGISTERS[kind]["fields"]
        keys = [
            "notes",
            "assessment",
            "followup_on",
            "author_name",
            "reviewer_name",
            "reviewed_at",
            "review_note",
            "permit",
            "observation",
            "action",
            "filename",
            "sha256",
        ]
        header = ["Record", "Date", REGISTERS[kind]["tagLabel"], "Review state", *[f["label"] for f in fields]]
        data = []
        for r in rows:
            line = [
                r["case_no"],
                r["recorded_on"],
                r["tag"],
                r["state"],
                *[r["fields"].get(f["key"]) for f in fields],
            ]
            if kind == "esg":
                line.append(METRICS[r["fields"]["metric"]])
            data.append(line + [r[k] for k in keys])
        response = csv_response(
            [header + (["Unit"] if kind == "esg" else []) + keys] + data, "environment-" + kind + ".csv"
        )
        response.headers.update(PRIVATE)
        return response
    rows = await db.q(sql + " limit 51 offset $8", [*args, offset])
    return JSON(
        {
            "rows": [public_row(r, user) for r in rows[:50]],
            "more": len(rows) > 50,
            "siteView": user.can_view_site(site),
            "canWrite": user.role_set() != {"auditor"},
        },
        headers=PRIVATE,
    )


@router.get("/summary")
async def summary(siteId: str, start: date, end: date, user: AuthUser = Depends(require_user())):
    site = uuid_param(siteId)
    require_site_view(user, site)
    interval(start, end)
    if end > today():
        raise bad_request("Choose a period ending today or earlier.")
    # A corrected, independently verified entry supersedes earlier entries for the same operational key.
    flow = await db.q(
        """
        with shifts as (select distinct on (kind,lower(tag),recorded_on,lower(fields->>'shift')) kind,fields
          from environment_records where site_id=$1 and state='verified' and kind in ('stp','etp')
          and recorded_on between $2 and $3 order by kind,lower(tag),recorded_on,lower(fields->>'shift'),created_at desc,id desc)
        select kind,count(*) as shifts,sum((fields->>'inflow')::numeric) as inflow,sum((fields->>'treated')::numeric) as treated,
          sum((fields->>'reuse')::numeric) as reuse,sum((fields->>'discharge')::numeric) as discharge from shifts group by kind order by kind
    """,
        [site, start, end],
    )
    esg = await db.q(
        """
        select distinct on (lower(tag),fields->>'metric',fields->>'start',fields->>'end')
          id,tag,fields from environment_records where site_id=$1 and kind='esg' and state='verified'
          and fields->>'start'>=$2::text and fields->>'end'<=$3::text
          order by lower(tag),fields->>'metric',fields->>'start',fields->>'end',recorded_on desc,created_at desc,id desc
    """,
        [site, start.isoformat(), end.isoformat()],
    )
    assets = await db.q(
        """
        with current as (select distinct on (kind,lower(tag),coalesce(fields->>'approval','')) kind,tag,id,fields,followup_on
          from environment_records where site_id=$1 and state='verified' and recorded_on<=$2
          and kind in ('trees','chemical','fire','consent')
          order by kind,lower(tag),coalesce(fields->>'approval',''),recorded_on desc,created_at desc,id desc)
        select kind,tag,id,fields->>'status' as status,followup_on from current
        where kind='trees' or followup_on<=$3 order by followup_on nulls last,kind,tag
    """,
        [site, end, end + timedelta(days=30)],
    )
    tree_counts = {}
    for a in assets:
        if a["kind"] == "trees":
            tree_counts[a["status"]] = tree_counts.get(a["status"], 0) + 1
    return JSON(
        {
            "flows": flow,
            "esg": esg,
            "trees": tree_counts,
            "due": [a for a in assets if a["followup_on"] and a["followup_on"] <= end + timedelta(days=30)],
        },
        headers=PRIVATE,
    )


async def load(c, user, rid, lock=False):
    r = await db.one(SELECT + " where e.id=$1" + (" for update of e" if lock else ""), [uuid_param(rid)], c)
    if not r:
        raise not_found()
    require_scope(user, r["site_id"])
    if r["author"] != user.id and not user.can_view_site(r["site_id"]):
        raise not_found()
    return r


@router.get("/{rid}")
async def detail(rid: str, user: AuthUser = Depends(require_user())):
    return JSON(public_row(await load(None, user, rid), user), headers=PRIVATE)


@router.get("/{rid}/attachment")
async def attachment(rid: str, user: AuthUser = Depends(require_user())):
    r = await load(None, user, rid)
    if not r["filename"]:
        raise not_found()
    return download_file(
        (await db.one("select evidence from environment_records where id=$1", [r["id"]]))["evidence"]
    )


@router.post("/{rid}/review")
async def review(rid: str, body: Review, user: AuthUser = Depends(require_user())):
    require_writer(user)
    async with db.tx() as c:
        r = await load(c, user, rid, True)
        if r["author"] == user.id or not user.can_verify(r["site_id"]):
            raise forbidden()
        if r["state"] != "submitted":
            raise conflict("This record has already been reviewed.")
        links = await resolve_links(c, user, r["site_id"], body.links)
        for key in links:
            links[key] = links[key] or r[key + "_id"]
        needs_action = (
            r["assessment"] == "Outside recorded limits"
            or r["kind"] == "release"
            or (r["kind"] == "fire" and r["fields"]["status"] == "Impaired")
        )
        if body.decision == "verified" and needs_action and not (links["observation"] or links["action"]):
            raise bad_request("Link a site observation or corrective action to verify this finding.")
        await c.execute(
            """update environment_records set state=$2,reviewed_by=$3,reviewed_at=now(),review_note=$4,
                           permit_id=$5,observation_id=$6,action_id=$7 where id=$1""",
            rid,
            body.decision,
            user.id,
            body.note,
            links["permit"],
            links["observation"],
            links["action"],
        )
        await audit(
            c,
            org_id=user.org_id,
            actor=user,
            action="transition",
            site_id=r["site_id"],
            record_id=rid,
            record_type="environment",
            changes={"decision": body.decision, "note": body.note, "links": links},
        )
    return JSON({"id": rid, "state": body.decision}, headers=PRIVATE)
