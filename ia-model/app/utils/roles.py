import json
import unicodedata

JSON_PATH = "./app/static/data/roles/roles_description.json" 


def _norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c))
    return s.casefold().strip()

def description_for_post(post: str):
    with open(JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    target = _norm(post)

    for k, v in data.items():
        if _norm(k) == target:
            return v.get("description")

    for v in data.values():
        if _norm(v.get("post")) == target:
            return v.get("description")

    return None
