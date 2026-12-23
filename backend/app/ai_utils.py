import math

CATEGORY_DEPARTMENT_MAP = {
    "Damaged Roads & Potholes": "Public Works & Roads",
    "Garbage Accumulation": "Sanitation & Waste Management",
    "Water Leakage": "Water Supply & Plumbing",
    "Drainage Problems": "Stormwater & Drainage",
    "Broken Streetlights": "Electrical & Street Lighting",
    "Public Infrastructure Damage": "Municipal Infrastructure",
}


def haversine_km(lat1, lon1, lat2, lon2):
    r = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def classify_priority(title, description, category):
    text = f"{title} {description}".lower()
    critical_words = ["accident", "danger", "electrocution", "collapse", "flood", "burst", "emergency", "injury"]
    high_words = ["major", "large", "blocked", "overflow", "dark", "broken", "severe", "leak"]
    if any(w in text for w in critical_words):
        return "Critical"
    if any(w in text for w in high_words) or category in ["Water Leakage", "Broken Streetlights"]:
        return "High"
    return "Medium"


def recommend_department_name(category):
    return CATEGORY_DEPARTMENT_MAP.get(category, "Municipal Infrastructure")


def classify_image_filename(filename):
    """Modular image classifier heuristic (works offline without external AI API)."""
    name = (filename or "").lower()
    if any(k in name for k in ["pothole", "road", "asphalt"]):
        return {"suggested_category": "Damaged Roads & Potholes", "confidence": 0.89}
    if any(k in name for k in ["garbage", "trash", "waste", "bin"]):
        return {"suggested_category": "Garbage Accumulation", "confidence": 0.87}
    if any(k in name for k in ["water", "leak", "pipe"]):
        return {"suggested_category": "Water Leakage", "confidence": 0.85}
    if any(k in name for k in ["drain", "sewer", "flood"]):
        return {"suggested_category": "Drainage Problems", "confidence": 0.84}
    if any(k in name for k in ["light", "lamp", "pole"]):
        return {"suggested_category": "Broken Streetlights", "confidence": 0.86}
    return {"suggested_category": "Public Infrastructure Damage", "confidence": 0.75}
