import uuid


def test_personal_learning_journal_and_retries(ctx):
    path = "/api/v1/learning/journal"
    entry = {"id": str(uuid.uuid4()), "topic": "wet-walkway", "stage": "attempt", "body": "My first decision and reasoning."}
    assert ctx.post(None, path, entry).status_code == 401
    first = ctx.post("W1", path, entry)
    assert first.status_code == 201 and "no-store" in first.headers["cache-control"]
    assert ctx.post("W1", path, entry).json() == first.json()
    assert ctx.post("W1", path, {**entry, "body": "A different answer."}).status_code == 409
    assert [r["id"] for r in ctx.get("W1", path).json()].count(entry["id"]) == 1
    for other in ("W2", "SO1", "HSE-admin"):
        assert entry["id"] not in [r["id"] for r in ctx.get(other, path).json()]
    assert ctx.post("W1", path, {**entry, "id": str(uuid.uuid4()), "body": " "}).status_code == 400
    assert ctx.post("W1", path, {**entry, "id": str(uuid.uuid4()), "stage": "review"}).status_code == 400
    assert ctx.post("W1", path, {**entry, "id": str(uuid.uuid4()), "stage": "review", "assessment": "practise"}).status_code == 201
    assert ctx.post("W1", path, {**entry, "stage": "field_signoff"}).status_code == 400


def test_same_learner_can_use_field_and_console(ctx):
    path = "/api/v1/learning/journal"
    entry = {"id": str(uuid.uuid4()), "topic": "permits", "stage": "portfolio", "body": "Fictional permit handover."}
    assert ctx.post("SO1", path, entry).status_code == 201
    assert any(r["id"] == entry["id"] for r in ctx.get("SO1-admin", path).json())


def test_first_visit_keeps_old_journals_and_separates_practice_records(ctx):
    path = "/api/v1/learning/journal"
    def record(topic, stage, **values):
        return {"id": str(uuid.uuid4()), "topic": topic, "stage": stage,
                "body": "Fictional practice evidence.", **values}

    old = record("permits", "attempt")
    assert ctx.post("SO1", path, old).status_code == 201
    cases = [record("visit-permits", "read"),
             record("visit-permits", "recognition", choice=2),
             record("visit-permits", "decision", choice=0),
             record("visit-permits", "transfer", choice=0),
             record("record-permit", "record")]
    for entry in cases:
        saved = ctx.post("SO1", path, entry)
        assert saved.status_code == 201 and saved.json()["choice"] == entry.get("choice")
        assert ctx.post("SO1", path, entry).json() == saved.json()
    assert ctx.post("SO1", path, {**cases[1], "choice": 0}).status_code == 409
    ids = {old["id"], *(entry["id"] for entry in cases)}
    assert ids <= {row["id"] for row in ctx.get("SO1-admin", path).json()}
    assert ids.isdisjoint(row["id"] for row in ctx.get("W2", path).json())
    for entry in [record("visit-exits", "decision"), record("visit-exits", "transfer", choice=3),
                  record("visit-exits", "read", choice=0), record("permits", "decision", choice=0),
                  record("visit-exits", "record"), record("visit-exits", "field_signoff")]:
        assert ctx.post("SO1", path, entry).status_code == 400
