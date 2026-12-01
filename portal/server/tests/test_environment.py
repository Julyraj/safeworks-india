"""Environmental records use live site permissions, independent review and traceable site limits."""

import base64
from datetime import date, timedelta
from uuid import uuid4
import pytest

from conftest import PHOTO
from safeworks.environment import REGISTERS, validate_values
from safeworks.routes.environment import today
from test_permits import ok

BASE = "/api/v1/environment"
SAMPLE = {
    "medium": "ETP outlet",
    "point": "Outlet 2",
    "parameter": "Synthetic analyte",
    "qualifier": "Measured",
    "value": "12",
    "unit": "mg/L",
    "maximum": "10",
    "basis": "Synthetic permit condition 8",
    "source": "Lab 17",
}


def body(ctx, kind, tag, fields, **extra):
    return {
        "clientId": str(uuid4()),
        "siteId": ctx.ids["siteA"],
        "kind": kind,
        "tag": tag,
        "recordedOn": today().isoformat(),
        "fields": fields,
        **extra,
    }


def test_measurement_rules():
    dt = date(2025, 3, 1)

    def measure(**changes):
        return validate_values("sample", {**SAMPLE, **changes}, dt)[1]

    assert measure(value="10") == "Within recorded limits"
    assert measure(value="9.99", minimum="10") == "Outside recorded limits"
    assert measure(maximum="", basis="") == "Review required"
    assert measure(qualifier="Below reporting limit", reportingLimit="4", value="") == "Review required"
    for changes in (
        {"maximum": "NaN"},
        {"value": "1e99999999"},
        {"value": "Infinity"},
        {"minimum": "11"},
        {"basis": ""},
        {"qualifier": "Not quantified"},
        {"unit": ""},
        {"unknown": "x"},
    ):
        with pytest.raises(ValueError):
            measure(**changes)
    assert len(REGISTERS) == 12


def test_monitoring_review_link_and_site_scope(ctx):
    sid = ctx.ids["siteA"]
    payload = body(
        ctx,
        "sample",
        "Monitor-18",
        SAMPLE,
        evidence={"name": "lab.jpg", "content": base64.b64encode(PHOTO).decode()},
    )
    assert ok(ctx.get("W1", BASE + "/catalog"))["registers"]["sample"]["fields"]
    rec = ok(ctx.post("W1", BASE, payload))
    path = BASE + "/" + rec["id"]
    assert ok(ctx.post("W1", BASE, payload)) == rec
    assert ctx.post("W1", BASE, {**payload, "tag": "different"}).status_code == 409
    assert ok(ctx.get("SO1", path))["assessment"] == "Outside recorded limits"
    for who in ["SOB", "W2"]:
        assert ctx.get(who, path).status_code == 404
        assert ctx.get(who, path + "/attachment").status_code == 404
    assert ctx.get("AUD-admin", path + "/attachment").content == PHOTO
    review = {"decision": "verified", "note": "Reviewed the lab report"}
    assert ctx.post("W1", path + "/review", review).status_code == 403
    assert ctx.post("AUD-admin", path + "/review", review).status_code == 403
    assert ctx.post("VER1", path + "/review", review).status_code == 400
    other = ctx.create_obs(who="SOB", siteId=ctx.ids["siteB"], areaId=ctx.ids["areaB1"])
    assert (
        ctx.post("SO1", path + "/review", {**review, "links": {"observation": other["caseNo"]}}).status_code == 400
    )
    obs = ctx.create_obs()
    ok(ctx.post("VER1", path + "/review", {**review, "links": {"observation": obs["caseNo"]}}))
    assert ctx.post("SH1", path + "/review", review).status_code == 409
    verified = ok(ctx.get("SO1", path))
    assert verified["observation_id"] == obs["id"] and verified["reviewer_name"] == "VER1"
    assert "observation_id" not in ok(ctx.get("W1", path))
    query = BASE + "?kind=sample&siteId=" + sid
    assert all(row["id"] != rec["id"] for row in ok(ctx.get("W2", query))["rows"])
    assert ctx.get("W1", query + "&export=true").status_code == 404
    csv = ctx.get("AUD-admin", query + "&export=true")
    assert all(s in csv.text for s in ("Monitor-18", "mg/L", "Synthetic permit condition 8", obs["caseNo"], "VER1"))
    assert ctx.post("AUD-admin", BASE, payload).status_code == 403
    assert ctx.post("W1", BASE, {**payload, "siteId": ctx.ids["siteB"]}).status_code == 404


def test_period_reports_supersede_history_and_keep_units(ctx):
    sid, day = ctx.ids["siteA"], today()

    def verify(kind, tag, fields, **extra):
        rec = ok(ctx.post("SO1", BASE, body(ctx, kind, tag, fields, **extra)))
        review = {"decision": "verified", "note": "Source checked"}
        assert ctx.post("SO1", BASE + "/" + rec["id"] + "/review", review).status_code == 403
        ok(ctx.post("SH1", BASE + "/" + rec["id"] + "/review", review))
        return rec

    plant = {
        "shift": "day",
        "inflow": "12",
        "treated": "10",
        "reuse": "5",
        "discharge": "5",
        "outlet": "Reuse tank",
        "source": "M1",
        "condition": "Operating",
    }
    verify("stp", "Unit 2", plant)
    verify("stp", "UNIT 2", {**plant, "treated": "11"})
    ok(ctx.post("W1", BASE, body(ctx, "etp", "Unreviewed", plant)))
    tree = {
        "species": "Neem",
        "location": "Plot 4",
        "status": "Planted",
        "work": "Tag fitted",
        "due": day.isoformat(),
    }
    verify("trees", "TREE-55", tree)
    verify("trees", "tree-55", {**tree, "status": "Established", "due": (day + timedelta(days=90)).isoformat()})
    verify("trees", "TREE-56", {**tree, "status": "Under care"})
    fields = {
        "metric": "Worker training",
        "start": day.isoformat(),
        "end": day.isoformat(),
        "amount": "2.5",
        "method": "Attendees × hours",
        "source": "Training register",
        "owner": "HR",
    }
    verify("esg", "Unit 2", fields)
    final = verify("esg", "UNIT 2", {**fields, "amount": "3.5"})
    result = ok(ctx.get("AUD-admin", BASE + f"/summary?siteId={sid}&start={day}&end={day}"))
    assert result["flows"] == [
        {"kind": "stp", "shifts": 1, "inflow": 12, "treated": 11, "reuse": 5, "discharge": 5}
    ]
    assert result["trees"] == {"Established": 1, "Under care": 1}
    assert [r["tag"] for r in result["due"]] == ["TREE-56"]
    assert [r["id"] for r in result["esg"]] == [final["id"]]
    assert "person-hours" in ctx.get("AUD-admin", BASE + "?siteId=" + sid + "&kind=esg&export=true").text
    assert ctx.get("W1", BASE + f"/summary?siteId={sid}&start={day}&end={day}").status_code == 404
    pages = ok(ctx.get("SO1", "/api/v1/permits/setup/" + sid))
    assert {"Confined space entry", "Fire protection impairment", "STP / ETP maintenance"} <= set(
        pages["categories"]
    )


@pytest.mark.parametrize("kind", REGISTERS)
def test_every_register_preserves_fields_and_can_be_returned(ctx, kind):
    day = today().isoformat()
    values = {}
    for f in REGISTERS[kind]["fields"]:
        if not f["required"]:
            continue
        if f["type"] == "select":
            value = f["choices"][0]
        elif f["type"] == "date":
            value = day
        elif f["type"] in {"number", "quantity", "count"}:
            value = "0"
        else:
            value = "Test source"
        values[f["key"]] = value
    if kind in ("sample", "air_noise"):
        values["value"] = "0"
    path = BASE + "/" + ok(ctx.post("W2", BASE, body(ctx, kind, "Returned test", values)))["id"]
    detail = ok(ctx.get("SO1", path))
    assert detail["fields"] == values and detail["state"] == "submitted"
    ok(ctx.post("SO1", path + "/review", {"decision": "returned", "note": "Source document needs a revision."}))
    assert ok(ctx.get("W2", path))["state"] == "returned"
    assert ctx.post("VER1", path + "/review", {"decision": "verified", "note": "Late edit"}).status_code == 409


def test_consent_renewal_and_work_permit_are_separate(ctx):
    from test_permits import template, new, job

    day = today()
    tid, _ = template(ctx)
    permit_path = new(ctx, tid, job(ctx))
    permit = ok(ctx.get("SO1", permit_path))
    fields = {
        "approval": "Consent to operate",
        "authority": "Test authority",
        "number": "ORDER-17",
        "scope": "Treatment train A",
        "status": "Granted",
        "expires": day.isoformat(),
        "owner": "Site officer",
        "due": (day + timedelta(days=90)).isoformat(),
    }
    payload = body(ctx, "consent", "Site approval 17", fields, links={"permit": permit["case_no"]})
    assert ctx.post("W1", BASE, payload).status_code == 403
    record = ok(ctx.post("SO1", BASE, payload))
    detail = ok(ctx.get("SH1", BASE + "/" + record["id"]))
    assert detail["followup_on"] == day.isoformat() and detail["permit_id"] == permit["id"]
    ok(ctx.post("SH1", BASE + "/" + record["id"] + "/review", {"decision": "verified", "note": "Order checked"}))
    assert ok(ctx.get("SO1", permit_path))["state"] == permit["state"]
    from datetime import datetime, timezone

    now = datetime.now(timezone.utc)
    report = ok(
        ctx.post(
            "SO1",
            "/api/v1/shift-reports/preview",
            {
                "siteId": ctx.ids["siteA"],
                "start": (now - timedelta(days=1)).isoformat(),
                "end": (now + timedelta(days=1)).isoformat(),
            },
        )
    )
    assert any(r["metric"] == "environment" and r["id"] == record["id"] for r in report["items"])
