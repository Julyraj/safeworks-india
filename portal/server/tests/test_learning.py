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
