"""The manager reviews photographs without operational or cross-site authority."""
from uuid import uuid4

import pytest
from conftest import PHOTO, PW, now_iso, run_job, seed
from safeworks.errors import HttpError
from safeworks.routes.admin.users import _validate_roles
from safeworks.schemas import RoleGrant
from safeworks.security import hash_password

ROOT = "/api/v1/observation-review"


@pytest.fixture(scope="module")
def manager(ctx):
    async def create(conn):
        return await seed.ensure_user(conn, ctx.ids["org"], "SM-A", "Site manager", await hash_password(PW),
                                      [("site_manager", ctx.ids["siteA"])])
    run_job(ctx, create)
    r = ctx.login("SM-A", kind="admin")
    assert r.status_code == 200
    ctx.tokens["manager"] = r.json()["token"]
    return "manager"


def report(ctx, who="W1", **kwargs):
    item = ctx.create_obs(who, media=[ctx.media_ref(PHOTO)], **kwargs)
    assert ctx.upload(who, item["uploads"][0]["url"], PHOTO).status_code == 200
    return item


def test_assignments(ctx):
    role = RoleGrant(role="site_manager", siteId=ctx.ids["siteA"])
    _validate_roles([role])
    for roles in ([role, RoleGrant(role="site_head", siteId=ctx.ids["siteA"])],
                  [role, RoleGrant(role="site_manager", siteId=ctx.ids["siteB"])],
                  [RoleGrant(role="site_manager")], [RoleGrant(role="site_manager", siteId=ctx.ids["siteA"], medicalData=True)],
                  [RoleGrant(role="hse_manager", siteId=ctx.ids["siteA"])]):
        with pytest.raises(HttpError):
            _validate_roles(roles)


def test_report_access(ctx, manager):
    item = report(ctx, anonymous=True)
    other = report(ctx, "SOB", site="siteB", area="areaB1")
    r = ctx.get(manager, ROOT, params={"q": item["caseNo"]})
    assert r.status_code == 200, r.text
    assert r.json()["total"] == 1
    assert "reporter" not in r.text.lower()
    assert ctx.get(manager, ROOT, params={"siteId": ctx.ids["siteB"]}).status_code == 404
    path = f"{ROOT}/{other['id']}/photos"
    assert ctx.get(manager, path).status_code == 404
    assert ctx.get("SO1-admin", path).status_code == 404
    assert ctx.get("HSE-admin", path).status_code == 200
    assert ctx.get("AUD-admin", path).status_code == 403
    assert ctx.get("W1", ROOT).status_code == 403
    assert ctx.login("SM-A", kind="field").status_code == 403
    assert ctx.get(manager, "/api/v1/me").json()["sites"][0]["id"] == ctx.ids["siteA"]
    for suffix in ("admin/users", "admin/sites", "dashboard", "actions", "observations", "inspections/runs", "exports/report.xlsx"):
        assert ctx.get(manager, "/api/v1/"+suffix).status_code == 403
    for suffix in ("observations", "observations/"+item["id"]+"/triage",
                   "observations/"+item["id"]+"/comments", "actions/"+str(uuid4())+"/verify"):
        assert ctx.post(manager, "/api/v1/"+suffix, {}).status_code == 403


def test_photo_threads_and_decisions(ctx, manager):
    item = report(ctx)
    other = report(ctx)
    path = f"{ROOT}/{item['id']}/photos"
    photo = ctx.get(manager, path).json()[0]
    assert not photo["after"] and photo["url"]
    post = path+"/"+photo["id"]+"/comments"
    payload = {"clientUuid": str(uuid4()), "body": "Please show the full repair."}
    assert ctx.post(manager, post, {"clientUuid": str(uuid4()), "body": "   "}).status_code == 400
    assert ctx.post(manager, post.replace(item["id"], other["id"]), payload).status_code == 404
    assert ctx.post(manager, post, payload).status_code == 200
    assert ctx.post(manager, post, payload).status_code == 200
    assert len(ctx.get("SO1-admin", path).json()[0]["comments"]) == 1
    assert ctx.get("SO1", "/api/v1/observations/"+item["id"]).json()["status"] == "submitted"
    action = ctx.triage_assign(item["id"], who="SO1-admin")["actions"][0]["id"]
    assert ctx.complete(action).status_code == 200
    after = next(it for it in ctx.get(manager, path).json() if it["after"])
    assert not after["comments"]
    for who in ("manager", "HSE-admin", "SO1-admin"):
        assert ctx.post(who, path+"/"+after["id"]+"/comments", {**payload, "clientUuid":str(uuid4())}).status_code == 200
    assert [len(it["comments"]) for it in ctx.get(manager, path).json()] == [1,3]
    assert ctx.verify(action, who="SO1-admin", result="not_effective", reason="Needs another check").json()["status"] == "reopened"
    assert ctx.complete(action).status_code == 200
    assert ctx.verify(action, who="HSE-admin").json()["status"] == "verified"
    assert ctx.get("HSE-admin", "/api/v1/observations/"+item["id"]).json()["status"] == "closed"
    decision = {"decision":"discard", "clientUuid":str(uuid4()), "reasonCode":"other",
                "reasonText":"Duplicate report", "capturedAt":now_iso()}
    assert ctx.post("SO1-admin", "/api/v1/observations/"+other["id"]+"/triage", decision).json()["status"] == "discarded"


def test_admin_can_assign_manager_without_other_grants(ctx):
    grant = {"role": "site_manager", "siteId": ctx.ids["siteA"]}
    payload = {"name": "Local Manager", "employeeCode": "SM-ADMIN-TEST", "roles": [grant]}
    url = "/api/v1/admin/users"
    assert ctx.post("ADMIN", url, {**payload, "loginType": "enrolment_code"}).status_code == 400
    created = ctx.post("ADMIN", url, payload)
    assert created.status_code == 201
    uid = created.json()["id"]
    assert created.json()["roles"][0]["role"] == "site_manager"
    extra = {"role": "site_safety_officer", "siteId": ctx.ids["siteA"]}
    assert ctx.post("ADMIN", url+"/"+uid+"/roles", {"roles": [grant, extra]}).status_code == 400
    assert ctx.post("ADMIN", url+"/"+uid+"/roles", {"roles": [{**grant, "siteId": ctx.ids["siteB"]}]}).status_code == 200
