from datetime import datetime, timedelta
from uuid import uuid4
from zoneinfo import ZoneInfo


def test_scoped_mentor_appointment_and_observed_evidence(ctx):
    base = "/api/v1/learning"
    appointment = {"siteId":ctx.ids["siteA"], "topic":"visit-gas-test", "mentorCode":"VER1",
                   "scope":"Observe external detector record review at the authorised station."}
    assert ctx.get("W1", base+"/field").json() == {"own":[], "sites":[], "grants":[]}
    assert ctx.post("SO1",base+"/mentors",appointment).status_code == 403
    assert ctx.post("SH1",base+"/mentors",{**appointment,"mentorCode":"SH1"}).status_code == 403
    assert ctx.post("SH1",base+"/mentors",{**appointment,"mentorCode":"SOB"}).status_code == 404
    assert ctx.post("SH1",base+"/mentors",{**appointment,"mentorCode":"W1"}).status_code == 404
    grant = ctx.post("SH1",base+"/mentors",appointment)
    assert grant.status_code == 201, grant.text
    gid = grant.json()["id"]
    assert ctx.post("SH1",base+"/mentors",appointment).status_code == 409
    assert any(g["id"]==gid and g["mine"] for g in ctx.get("VER1",base+"/field").json()["grants"])
    today=datetime.now(ZoneInfo("Asia/Kolkata")).date()
    observation = {"id":str(uuid4()),"grantId":gid,"learnerCode":"W1","scope":"External record review.",
                   "evidence":"Observed learner identify the missing station in worksheet OB-7.",
                   "observedOn":today.isoformat(),"witnessed":True}
    for other in ("W1","SO1","SH1","SOB","HSE-admin"):
        assert ctx.post(other,base+"/field-signoffs",observation).status_code == 403
    for change,code in [({"learnerCode":"VER1"},403),({"learnerCode":"SOB"},404),({"witnessed":False},400),
                        ({"observedOn":(today+timedelta(days=1)).isoformat()},400),({"evidence":""},400)]:
        assert ctx.post("VER1",base+"/field-signoffs",{**observation,**change}).status_code == code
    saved = ctx.post("VER1",base+"/field-signoffs",observation)
    assert saved.status_code == 201, saved.text
    assert ctx.post("VER1",base+"/field-signoffs",observation).json() == saved.json()
    assert ctx.post("VER1",base+"/field-signoffs",{**observation,"scope":"Different observed task."}).status_code == 409
    own = ctx.get("W1",base+"/field").json()["own"]
    assert len(own)==1 and own[0]["scope"]==observation["scope"] and own[0]["topic"]=="visit-gas-test"
    for other in ("W2","VER1","HSE-admin"):
        assert ctx.get(other,base+"/field").json()["own"]==[]
    assert ctx.post("VER1",base+"/mentors/"+gid+"/revoke",{}).status_code==403
    assert ctx.post("SH1",base+"/mentors/"+gid+"/revoke",{}).status_code==200
    assert ctx.get("VER1",base+"/field").json()["grants"]==[]
    assert ctx.post("VER1",base+"/field-signoffs",{**observation,"id":str(uuid4())}).status_code==403
    assert ctx.get("W1",base+"/field").json()["own"]==own


def test_online_assessments_only_reach_journal(ctx):
    base = "/api/v1/learning"
    data = {"body":"A fictional task with its evidence and professional boundary."}
    for topic,stage,result in [("visit-light","measurement",True),("calc-abc-1","calculation",False),("brief-abc","brief",None)]:
        entry={**data,"id":str(uuid4()),"topic":topic,"stage":stage,"passed":result}
        saved=ctx.post("W2",base+"/journal",entry)
        assert saved.status_code==201 and saved.json()["passed"] is result
        assert ctx.post("W2",base+"/journal",entry).json()==saved.json()
        assert ctx.post("W2",base+"/journal",{**entry,"topic":"fake"}).status_code==400
        assert ctx.post("W2",base+"/journal",{**entry,"stage":"field_signoff"}).status_code==400
        assert ctx.post("W2",base+"/journal",{**entry,"stage":"read","passed":True}).status_code==400
    assert ctx.get("W2",base+"/field").json()=={"own":[],"sites":[],"grants":[]}
