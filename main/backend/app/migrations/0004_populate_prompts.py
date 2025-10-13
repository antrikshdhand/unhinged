from django.db import migrations
from pathlib import Path
import json

FILENAME = "prompts.json"

def _read_json():
    path = Path(__file__).resolve().parent / FILENAME
    if not path.exists():
        raise FileNotFoundError(f"Prompt JSON not found at: {path}")
    with path.open(encoding="utf-8") as f:
        data = json.load(f)
    if not isinstance(data, list):
        raise ValueError("prompts.json must be a JSON array of objects")
    return data

def load_prompts(apps, schema_editor):
    Prompt = apps.get_model("app", "Prompt")
    rows = _read_json()

    # Upsert by question
    for row in rows:
        q = (row.get("question") or "").strip()
        if not q:
            continue  # skip empty
        q = q[:200]  # safety cap for CharField(max_length=200)
        defaults = {
            "category": (row.get("category") or None),
        }
        Prompt.objects.get_or_create(question=q, defaults=defaults)

def unload_prompts(apps, schema_editor):
    Prompt = apps.get_model("app", "Prompt")
    try:
        rows = _read_json()
    except Exception:
        # If file missing on reverse, do nothing (keep data)
        return
    questions = []
    for row in rows:
        q = (row.get("question") or "").strip()
        if q:
            questions.append(q[:200])
    if questions:
        Prompt.objects.filter(question__in=questions).delete()

class Migration(migrations.Migration):

    dependencies = [
        ("app", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(load_prompts, reverse_code=unload_prompts),
    ]
