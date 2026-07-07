
from difflib import get_close_matches
import re
import json

file_path = "./app/static/data/plants/plant_diseases.json"

def build_index(dataset):
    return {p["plant"].lower(): p for p in dataset.get("plants", [])}

def _guess_key(q, index):
    q = q.strip().lower()
    if q in index:
        return q
    for k in index:
        if q in k:
            return k
    m = get_close_matches(q, index.keys(), n=1, cutoff=0.6)
    return m[0] if m else None

def get_disease_names(plant_query, dataset):
    idx = build_index(dataset)
    key = _guess_key(plant_query, idx)
    if not key:
        return []
    return [d["name"] for d in idx[key].get("diseases", []) if d.get("name")]


def find_disease(plante_name:str, paragraph: str) -> str:

    with open(file_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    diseases = get_disease_names(plante_name, data)
    text = paragraph.lower()
    for disease in diseases:
        if re.search(r"\b" + re.escape(disease.lower()) + r"\b", text):
            return disease
    return None