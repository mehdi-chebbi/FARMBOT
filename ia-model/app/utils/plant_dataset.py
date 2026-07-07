import json
from typing import Dict, List


JSON_SOURCE = "./app/static/data/plants/plant_diseases.json" 

def load_index(src: str) -> Dict[str, dict]:
    """src can be a file path or a raw JSON string."""
    try:
        with open(src, "r", encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        data = json.loads(src)
    # index plants by lowercase name for case-insensitive lookup
    return {p["plant"].lower(): p for p in data["plants"]}

def diseases_for_plant(index: Dict[str, dict], plant_name: str) -> List[dict]:
    key = plant_name.strip().lower()
    plant = index.get(key)
    if not plant:
        # Return a deterministic JSON error string (good for LLM routing)
        return []
    return plant.get("diseases", [])

# -------- Option A: Text payload (nice for prompts) --------
def format_as_text_payload(plant_label: str, diseases: List[dict]) -> str:
    if not diseases:
        return f"plant: {plant_label}\ndiseases: []"
    lines = [f"plant: {plant_label}", "diseases:"]
    for d in diseases:
        lines.append(f"- name: {d.get('name', '')}")
        # keep a stable order for common fields
        if "description" in d:
            lines.append(f"  description: {d['description']}")
        if "prediction_parameters" in d:
            lines.append(f"  prediction_parameters: {d['prediction_parameters']}")
        # include any extra fields automatically
        for k, v in d.items():
            if k in ("name", "description", "prediction_parameters"):
                continue
            lines.append(f"  {k}: {v}")
    return "\n".join(lines)

def build_llm_text_payload(plant_name: str) -> str:
    idx = load_index(JSON_SOURCE)
    plant_key = plant_name.strip().lower()
    plant_obj = idx.get(plant_key)
    if not plant_obj:
        return json.dumps({
            "error": "plant_not_found",
            "query": plant_name,
            "available": sorted(idx.keys())
        }, ensure_ascii=False)
    diseases = diseases_for_plant(idx, plant_name)
    return format_as_text_payload(plant_obj["plant"], diseases)

# -------- Option B: JSON string payload (structured) --------
def build_llm_json_payload(plant_name: str) -> str:
    idx = load_index(JSON_SOURCE)
    plant_key = plant_name.strip().lower()
    plant_obj = idx.get(plant_key)
    if not plant_obj:
        return json.dumps({
            "error": "plant_not_found",
            "query": plant_name,
            "available": sorted(idx.keys())
        }, ensure_ascii=False)
    diseases = diseases_for_plant(idx, plant_name)
    return json.dumps({
        "plant": plant_obj["plant"],
        "diseases": diseases
    }, ensure_ascii=False, indent=2)
