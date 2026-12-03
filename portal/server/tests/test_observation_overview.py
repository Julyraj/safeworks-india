"""Daily dashboard totals, people filters and Indian calendar boundaries."""
from conftest import run

URL = "/api/v1/dashboard/observations"
DATES = {"from": "2020-03-01", "to": "2020-03-03"}


def test_observation_overview(ctx):
    first = ctx.create_obs()
    second = ctx.create_obs("W2", anonymous=True)
    excluded = ctx.create_obs()
    ctx.triage_assign(first["id"])
    async def dates(c):
        for obs, stamp in [(first, "2020-02-29 18:30:00"), (second, "2020-03-03 18:29:59.999999"),
                           (excluded, "2020-03-03 18:30:00")]:
            await c.execute("update observations set received_at = $1::text::timestamp at time zone 'UTC' where id = $2",
                            stamp, obs["id"])
    run(dates)

    def view(**filters):
        r = ctx.get("SO1-admin", URL, params={**DATES, **filters})
        assert r.status_code == 200, r.text
        return r.json()

    overview = view()
    assert overview["daily"] == {"2020-03-01": 1, "2020-03-02": 0, "2020-03-03": 1}
    assert overview["bySite"] == {ctx.ids["siteA"]: 2}
    assert overview["byStatus"] == {"action_assigned": 1, "submitted": 1}
    assert overview["accounts"] >= overview["activeUsers"] > 0
    assert [p["id"] for p in overview["choices"]["reporter"]] == [ctx.ids["w1"]]
    assert view(officer="pending")["byStatus"] == {"submitted": 1}
    assert view(owner=ctx.ids["own1"], reporter=ctx.ids["w1"], officer=ctx.ids["so1"],
                status="action_assigned", type="unsafe_condition")["byStatus"] == {"action_assigned": 1}
    assert view(reporter=ctx.ids["w2"])["byStatus"] == {}
    assert view(to="2020-03-01")["daily"] == {"2020-03-01": 1}
    assert view(risk="extreme")["elevated"] == 0
    assert view(type="near_miss")["bySite"] == {ctx.ids["siteA"]: 0}


def test_overview_access_and_dates(ctx):
    for who in ("SO1", "W1"):
        assert ctx.get(who, URL, params=DATES).status_code == 403
    assert ctx.get("SO1-admin", URL, params={**DATES, "siteIds": ctx.ids["siteB"]}).status_code == 404
    for bad in ("", "2019-12-31", "2022-01-01"):
        assert ctx.get("HSE-admin", URL, params={**DATES, "to": bad}).status_code == 400
    r = ctx.get("AUD-admin", URL, params=DATES).json()
    assert not r["canNameReporters"] and not r["choices"]["reporter"]
    assert ctx.get("AUD-admin", URL, params={**DATES, "reporter": ctx.ids["w1"]}).status_code == 403
    assert len(ctx.get("HSE-admin", URL, params=DATES).json()["bySite"]) > 1


def test_membership_counts_each_account_once(ctx):
    def snapshot():
        return ctx.get("HSE-admin", URL, params=DATES).json()
    before = snapshot()

    async def count_with_extra_role(c):
        return await c.fetchval("""insert into user_site_roles (user_id, role, site_id)
                                    values ($1, 'reporter', $2) returning id""", ctx.ids["own1"], ctx.ids["siteB"])
    extra = run(count_with_extra_role)
    try:
        after = snapshot()
        for key in ("accounts", "activeUsers"):
            assert before[key] == after[key]
    finally:
        run(lambda c: c.execute("delete from user_site_roles where id = $1", extra))
