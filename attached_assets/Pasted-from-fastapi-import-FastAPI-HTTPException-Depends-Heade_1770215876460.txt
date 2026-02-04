from fastapi import FastAPI, HTTPException, Depends, Header
from database import SessionLocal, Target, Check, init_db
from scheduler import start_scheduler
from pydantic import BaseModel
from datetime import datetime, timedelta

API_KEY = "ma_super_cle_api"

app = FastAPI(title="Down Detector API")

def get_api_key(x_api_key: str = Header(...)):
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API Key")

class TargetCreate(BaseModel):
    url: str
    name: str = ""

class TargetOut(BaseModel):
    id: int
    url: str
    name: str
    created_at: datetime

    class Config:
        orm_mode = True

class CheckOut(BaseModel):
    id: int
    target_id: int
    status: str
    response_time: float
    created_at: datetime

    class Config:
        orm_mode = True

init_db()
start_scheduler()

@app.get("/targets", dependencies=[Depends(get_api_key)], response_model=list[TargetOut])
def list_targets():
    db = SessionLocal()
    targets = db.query(Target).all()
    db.close()
    return targets

@app.post("/targets", dependencies=[Depends(get_api_key)], response_model=TargetOut)
def add_target(t: TargetCreate):
    if not t.url.startswith("http://") and not t.url.startswith("https://"):
        raise HTTPException(status_code=400, detail="URL must start with http:// or https://")

    db = SessionLocal()
    existing = db.query(Target).filter(Target.url == t.url).first()
    if existing:
        db.close()
        raise HTTPException(status_code=400, detail="URL already exists")

    target = Target(url=t.url, name=t.name)
    db.add(target)
    db.commit()
    db.refresh(target)
    db.close()

    return target

@app.delete("/targets/{id}", dependencies=[Depends(get_api_key)])
def delete_target(id: int):
    db = SessionLocal()
    target = db.query(Target).filter(Target.id == id).first()
    if not target:
        db.close()
        raise HTTPException(status_code=404, detail="Target not found")

    db.delete(target)
    db.commit()
    db.close()
    return {"detail": "Deleted"}

@app.get("/targets/{id}/checks", dependencies=[Depends(get_api_key)], response_model=list[CheckOut])
def get_checks(id: int, limit: int = 50):
    db = SessionLocal()
    checks = db.query(Check).filter(Check.target_id == id).order_by(Check.created_at.desc()).limit(limit).all()
    db.close()
    return checks

@app.post("/notify_test", dependencies=[Depends(get_api_key)])
def notify_test():
    # Ici on simule une notification.
    # L'app Flutter devra appeler ce endpoint et afficher une notif.
    return {"detail": "Notification trigger received"}
