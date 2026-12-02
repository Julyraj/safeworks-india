"""Observed learning assessments. Practice journals and operational authorisations are independent."""
from datetime import date, datetime
from typing import Annotated, Literal
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends
from pydantic import StringConstraints

from .. import db
from ..auth import require_user
from ..errors import bad_request, conflict, forbidden, not_found
from ..http import JSON, uuid_param
from ..rbac import AuthUser, VERIFY_ROLES, require_scope
from ..schemas import In, UuidStr

router = APIRouter()
PRIVATE = {"Cache-Control": "private, no-store", "Vary": "Authorization"}
INDIA = ZoneInfo("Asia/Kolkata")
MANAGERS = {"site_head", "hse_manager", "admin"}
EmployeeCode = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
Scope = Annotated[str, StringConstraints(strip_whitespace=True, min_length=8, max_length=600)]


class Appointment(In):
    site_id: UuidStr
    topic: Annotated[str, StringConstraints(pattern=r"^visit-[a-z][a-z0-9-]{0,43}$")]
    mentor_code: EmployeeCode
    scope: Scope


class Observation(In):
    id: UuidStr
    grant_id: UuidStr
    learner_code: EmployeeCode
    observed_on: date
    scope: Scope
    evidence: Annotated[str, StringConstraints(strip_whitespace=True, min_length=12, max_length=2000)]
    witnessed: Literal[True]


async def participant(org_id, site_id, code, c, roles=None):
    row = await db.one("""select u.id from users u where u.org_id=$1 and lower(u.employee_code)=lower($3)
            and u.status='active' and (u.expires_at is null or u.expires_at>now()) and exists (
              select 1 from user_site_roles r where r.user_id=u.id and (r.site_id=$2 or r.site_id is null)
              and (r.expires_at is null or r.expires_at>now()) and ($4::text[] is null or r.role::text=any($4)))""",
            [org_id, site_id, code, sorted(roles) if roles else None], c)
    if not row:
        raise not_found("No eligible employee with that code at this site.", key=None)
    return row["id"]


def manage(user, site_id):
    require_scope(user, site_id)
    if not user.roles_at(site_id) & MANAGERS:
        raise forbidden()


@router.get("/field")
async def field(user: AuthUser = Depends(require_user())):
    sites = [s for s in user.sites_in_scope() if user.roles_at(s) & MANAGERS]
    assess = [s for s in user.sites_in_scope() if user.roles_at(s) & VERIFY_ROLES]
    available = await db.q("""select id,coalesce(name_i18n->>'en',code) as name from sites
                              where id=any($1::uuid[]) order by code""", [sites])
    grants = await db.q("""select g.id,g.site_id as "siteId",g.topic,g.scope,u.employee_code as mentor,
                           coalesce(s.name_i18n->>'en',s.code) as site, g.mentor_id=$1 as mine
                           from learning_mentor_grants g join sites s on s.id=g.site_id join users u on u.id=g.mentor_id
                           where g.revoked_at is null and (g.site_id=any($2::uuid[]) or
                           (g.mentor_id=$1 and g.site_id=any($3::uuid[]))) order by s.code,g.topic""", [user.id,sites,assess])
    own = await db.q("""select f.id,g.topic,g.scope as "appointedScope",f.scope,f.evidence,f.observed_on as "observedOn",
                        coalesce(nullif(p.full_name,''),u.employee_code) as mentor,coalesce(s.name_i18n->>'en',s.code) as site
                        from learning_field_signoffs f join learning_mentor_grants g on g.id=f.grant_id
                        join users u on u.id=f.mentor_id left join people p on p.id=u.person_id join sites s on s.id=g.site_id
                        where f.learner_id=$1 order by f.observed_on desc,f.recorded_at desc""", [user.id])
    return JSON({"own":own,"sites":available,"grants":grants}, headers=PRIVATE)


@router.post("/mentors")
async def appoint(body: Appointment, user: AuthUser = Depends(require_user())):
    manage(user, body.site_id)
    async with db.tx() as c:
        mentor = await participant(user.org_id, body.site_id, body.mentor_code, c, VERIFY_ROLES)
        if mentor == user.id:
            raise forbidden("Ask another authorised manager to appoint you.", key=None)
        row = await db.one("""insert into learning_mentor_grants (site_id,topic,scope,mentor_id,appointed_by)
                            values ($1,$2,$3,$4,$5) on conflict do nothing returning id""",
                            [body.site_id,body.topic,body.scope,mentor,user.id], c)
        if not row:
            raise conflict("An active appointment already exists for this mentor, lesson and site.", key=None)
    return JSON(row, status_code=201, headers=PRIVATE)


@router.post("/mentors/{appointment}/revoke")
async def revoke(appointment: str, user: AuthUser = Depends(require_user())):
    async with db.tx() as c:
        grant = await db.one("select site_id from learning_mentor_grants where id=$1 for update", [uuid_param(appointment)], c)
        if not grant:
            raise not_found()
        manage(user, grant["site_id"])
        await c.execute("update learning_mentor_grants set revoked_at=now(),revoked_by=$2 where id=$1 and revoked_at is null",
                        appointment,user.id)
    return JSON({"revoked":True}, headers=PRIVATE)


@router.post("/field-signoffs")
async def sign(body: Observation, user: AuthUser = Depends(require_user())):
    async with db.tx() as c:
        grant = await db.one("""select id,site_id,appointed_at,revoked_at from learning_mentor_grants
                                where id=$1 and mentor_id=$2 for update""", [body.grant_id,user.id], c)
        if not grant:
            raise forbidden()
        site = grant["site_id"]
        require_scope(user,site)
        await participant(user.org_id,site,user.employee_code,c,VERIFY_ROLES)
        learner = await participant(user.org_id,site,body.learner_code,c)
        if learner == user.id:
            raise forbidden("The observed learner must be another person.", key=None)
        fields = [grant["id"],learner,body.observed_on,body.scope,body.evidence]
        async def prior_assessment():
            previous = await db.one("""select id,grant_id,learner_id,observed_on,scope,evidence from learning_field_signoffs
                                       where mentor_id=$1 and request_id=$2""", [user.id,body.id], c)
            if previous is None:
                return None
            if [previous[k] for k in ("grant_id","learner_id","observed_on","scope","evidence")] != fields:
                raise conflict("This assessment identifier already belongs to a different observation.", key=None)
            return {"id":previous["id"]}

        previous = await prior_assessment()
        if previous is not None:
            return JSON(previous, headers=PRIVATE)
        if grant["revoked_at"] is not None:
            raise forbidden()
        if not grant["appointed_at"].astimezone(INDIA).date() <= body.observed_on <= datetime.now(INDIA).date():
            raise bad_request("Choose an observation date within the appointment, through today in India.")
        row = await db.one("""insert into learning_field_signoffs
            (mentor_id,request_id,grant_id,learner_id,observed_on,scope,evidence)
            values ($1,$2,$3,$4,$5,$6,$7) on conflict (mentor_id,request_id) do nothing returning id""",
            [user.id,body.id,*fields], c)
        if row is None:
            return JSON(await prior_assessment(), headers=PRIVATE)
    return JSON(row, status_code=201, headers=PRIVATE)
