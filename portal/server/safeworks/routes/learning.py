"""A private, append-only study journal. Only the signed-in learner can read or add entries."""
from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from pydantic import StringConstraints, model_validator

from .. import db
from ..auth import require_user
from ..errors import conflict
from ..http import JSON
from ..rbac import AuthUser
from ..schemas import In, UuidStr

router = APIRouter(prefix="/api/v1/learning")
PRIVATE = {"Cache-Control": "private, no-store", "Vary": "Authorization"}
COLUMNS = 'client_id as id, topic, stage, body, assessment, created_at as "createdAt"'


class Entry(In):
    id: UuidStr
    topic: Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9-]{0,49}$")]
    stage: Literal["attempt", "review", "portfolio", "evidence", "defence"]
    body: Annotated[str, StringConstraints(min_length=1, max_length=5000)]
    assessment: Literal["practise", "revisit"] | None = None

    @model_validator(mode="after")
    def review_result(self):
        if (self.stage == "review") != (self.assessment is not None):
            raise ValueError("Choose a review interval when saving a reflection.")
        return self


@router.get("/journal")
async def journal(user: AuthUser = Depends(require_user())):
    rows = await db.q(f"select {COLUMNS} from learning_entries where user_id=$1 order by created_at,client_id", [user.id])
    return JSON(rows, headers=PRIVATE)


@router.post("/journal")
async def save(body: Entry, user: AuthUser = Depends(require_user())):
    values = [user.id, body.id, body.topic, body.stage, body.body, body.assessment]
    async with db.tx() as c:
        row = await db.one(
            f"""insert into learning_entries (user_id,client_id,topic,stage,body,assessment)
                values ($1,$2,$3,$4,$5,$6) on conflict (user_id,client_id) do nothing returning {COLUMNS}""",
            values, c)
        if row:
            return JSON(row, status_code=201, headers=PRIVATE)
        previous = await db.one(f"select {COLUMNS} from learning_entries where user_id=$1 and client_id=$2", values[:2], c)
        if any(previous[key] != getattr(body, key) for key in ("topic", "stage", "body", "assessment")):
            raise conflict("This entry has already been saved with different wording.")
        return JSON(previous, headers=PRIVATE)
