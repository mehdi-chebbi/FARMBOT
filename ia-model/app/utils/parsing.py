

def safe_float(value):
    try:
        return float(value)
    except (ValueError, TypeError):
        return None
    
def clean_string(value):
    if value is None:
        return None
    if value.lower() in ["string", "null", "none", "undefined", ""]:
        return None
    return value
