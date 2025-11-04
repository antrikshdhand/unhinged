import json
import os
import uuid
from datetime import datetime, timezone
from zoneinfo import ZoneInfo  
from django.http import JsonResponse, HttpRequest
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt

LOG_PATH = os.path.join("logs", "events.jsonl") 
SYDNEY_TZ = ZoneInfo("Australia/Sydney")

os.makedirs(os.path.dirname(LOG_PATH), exist_ok=True)

def _now_sydney_iso():
    """Return current time in ISO format with Sydney timezone offset."""
    return datetime.now(SYDNEY_TZ).isoformat()

def _write_log(data):
    """Append one JSON event to logs/events.jsonl."""
    with open(LOG_PATH, "a", encoding="utf-8") as f:
        f.write(json.dumps(data) + "\n")

def custom_404(request, exception):
    err_id = str(uuid.uuid4())[:8]
    event = {
        "type": "server_404",
        "time": _now_sydney_iso(),
        "path": request.path,
        "referer": request.META.get("HTTP_REFERER"),
        "ip": request.META.get("REMOTE_ADDR"),
        "error_id": err_id,
    }
    _write_log(event)
    return render(request, "errors/404.html", status=404)

def custom_500(request):
    err_id = str(uuid.uuid4())[:8]
    event = {
        "type": "server_500",
        "time": _now_sydney_iso(),
        "path": getattr(request, "path", None),
        "error_id": err_id,
    }
    _write_log(event)
    req = HttpRequest()
    req.META["X_ERROR_ID"] = err_id
    return render(req, "errors/500.html", status=500)

@csrf_exempt
def frontend_log(request):
    """Receive 404/500 or other client logs from React and save as JSON."""
    if request.method != "POST":
        return JsonResponse({"detail": "Method not allowed"}, status=405)

    try:
        data = json.loads(request.body.decode("utf-8"))
    except Exception:
        data = {}

    event = {
        "type": data.get("type", "client_event"),
        "path": data.get("path"),
        "error_id": data.get("errorId", str(uuid.uuid4())[:8]),
        "message": data.get("message"),
        "ip": request.META.get("REMOTE_ADDR"),
        "time": _now_sydney_iso(),
    }
    _write_log(event)
    return JsonResponse({"ok": True})