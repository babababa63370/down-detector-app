import requests
from datetime import datetime

def check_url(url):
    try:
        r = requests.get(url, timeout=5)
        return r.status_code == 200, datetime.utcnow(), r.elapsed.total_seconds()
    except:
        return False, datetime.utcnow(), None
