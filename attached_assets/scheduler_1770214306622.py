import requests
from database import SessionLocal, Target, Check
from datetime import datetime
from apscheduler.schedulers.background import BackgroundScheduler

scheduler = BackgroundScheduler()

def check_all_targets():
    db = SessionLocal()
    targets = db.query(Target).all()

    for t in targets:
        try:
            start = datetime.utcnow()
            res = requests.get(t.url, timeout=10)
            elapsed = (datetime.utcnow() - start).total_seconds() * 1000

            status = "up" if res.status_code == 200 else "down"
            check = Check(target_id=t.id, status=status, response_time=elapsed)
            db.add(check)
            db.commit()

        except Exception as e:
            check = Check(target_id=t.id, status="down", response_time=0)
            db.add(check)
            db.commit()

    db.close()

def start_scheduler():
    scheduler.add_job(check_all_targets, 'interval', minutes=1)
    scheduler.start()
