
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np
import re
from datetime import datetime
import logging

# ── Logging setup ──
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("energy_autopsy")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load model ONCE at startup ───
model = joblib.load("energy_model.pkl")
MODEL_FEATURES = list(model.feature_names_in_)
log.info(f"Model loaded. Features ({len(MODEL_FEATURES)}): {MODEL_FEATURES[:8]} ...")


def build_input_row(overrides: dict) -> pd.DataFrame:
    """Single source of truth for feature construction.
    Creates a full MODEL_FEATURES row, fills time cols, then applies overrides.
    """
    now = datetime.now()
    row = {col: 0.0 for col in MODEL_FEATURES}

    row["year"]        = float(now.year)
    row["month"]       = float(now.month)
    row["day"]         = float(now.day)
    row["hour"]        = float(now.hour)
    row["minute"]      = float(now.minute)
    row["weekofyear"]  = float(now.isocalendar()[1])
    row["weekday_num"] = float(now.weekday())
    row["isWeekend"]   = 1.0 if now.weekday() >= 5 else 0.0

    unknown = []
    for key, val in overrides.items():
        if key in row:
            row[key] = float(val)
        else:
            unknown.append(key)

    if unknown:
        log.warning(f"build_input_row: unknown keys (ignored): {unknown}")

    df = pd.DataFrame([row])[MODEL_FEATURES]
    log.info(
        f"Input row built | overrides={overrides} | "
        f"Fridge={row.get('Fridge')} "
        f"AC={row.get('Air conditioning [kW]')} "
        f"temp={row.get('temperature')}"
    )
    return df


def run_model(overrides: dict) -> float:
    """Run the ML model and return a rounded prediction."""
    df = build_input_row(overrides)
    pred = float(model.predict(df)[0])
    log.info(f"Model prediction: {pred:.4f} kWh | overrides={overrides}")
    return round(pred, 4)


# ── NLP feature extraction────

def extract_features_from_nlp(query: str) -> dict:
    """
    Rule-based NLP extractor. Returns {"fridge": f, "ac": a, "temp": t}.
    Uses tiered matching: explicit number > descriptive phrase > domain default.
    All defaults are the model's training-set medians.
    """
    q = query.lower().strip()

    # ── TEMPERATURE ───

    temp = None

    m = re.search(r"(\d+(?:\.\d+)?)\s*(?:°c|degrees?\s*c(?:elsius)?|°?\s*c\b)", q)
    if m:
        temp = float(m.group(1))

    if temp is None:
        m = re.search(r"temp(?:erature)?[:\s]+(\d+(?:\.\d+)?)", q)
        if m:
            temp = float(m.group(1))

    if temp is None:
        if any(p in q for p in ["heat wave", "extreme heat", "very hot"]):
            temp = 40.0
        elif any(p in q for p in ["hot day", "hot weather", "scorching"]):
            temp = 36.0
        elif any(p in q for p in ["warm day", "warm weather"]):
            temp = 32.0
        elif any(p in q for p in ["mild", "moderate", "comfortable"]):
            temp = 26.0
        elif any(p in q for p in ["cool", "cold day"]):
            temp = 20.0

    if temp is None:
        temp = 28.0

    # ── FRIDGE ────
    fridge = None

    m = re.search(r"fridge[:\s]+(\d+(?:\.\d+)?)\s*(?:kw)?", q)
    if not m:
        m = re.search(r"(\d+(?:\.\d+)?)\s*kw\s+fridge", q)
    if m:
        fridge = float(m.group(1))

    if fridge is None:
        if "large fridge" in q or "big fridge" in q or "double fridge" in q:
            fridge = 0.8
        elif "small fridge" in q or "mini fridge" in q:
            fridge = 0.25
        elif "fridge" in q or "refrigerator" in q:
            fridge = 0.5

    if fridge is None:
        fridge = 0.5

    # ── AC ───
    ac = None

    m = re.search(r"(?:ac|air\s*con(?:ditioning)?)[:\s]+(\d+(?:\.\d+)?)\s*(?:kw)?", q)
    if not m:
        m = re.search(r"(\d+(?:\.\d+)?)\s*kw\s+(?:ac|air\s*con)", q)
    if m:
        ac = float(m.group(1))

    if ac is None:
        m = re.search(r"(\d+)\s+(?:ac(?:s)?|air\s*con(?:s)?|units?)", q)
        if m:
            count = int(m.group(1))
            ac = count * 1.5

    if ac is None:
        if any(p in q for p in ["ac all day", "ac running all", "ac 24", "ac whole day"]):
            ac = 3.0
        elif any(p in q for p in ["ac 8 hour", "ac eight hour", "ac 8hr"]):
            ac = 2.0
        elif any(p in q for p in ["no ac", "without ac", "ac off"]):
            ac = 0.0
        elif any(p in q for p in ["ac", "air condition", "a/c"]):
            ac = 1.5

    if ac is None:
        ac = 1.5

    log.info(f"NLP extracted | query='{query[:60]}' | fridge={fridge} ac={ac} temp={temp}")
    return {"fridge": fridge, "ac": ac, "temp": temp}


# ── Schemas ───
class InputData(BaseModel):
    fridge: float
    ac: float
    temp: float


class NlpInput(BaseModel):
    query: str


# ── Endpoints ───
@app.post("/predict")
def predict(data: InputData):
    overrides = {
        "Fridge":                data.fridge,
        "Air conditioning [kW]": data.ac,
        "temperature":           data.temp,
    }
    prediction = run_model(overrides)
    return {"prediction": prediction}


@app.post("/nlp_predict")
def nlp_predict(payload: NlpInput):
    features = extract_features_from_nlp(payload.query)
    overrides = {
        "Fridge":                features["fridge"],
        "Air conditioning [kW]": features["ac"],
        "temperature":           features["temp"],
    }
    # Uses the SAME model path as /predict — guaranteed consistency
    prediction = run_model(overrides)
    return {
        "prediction": prediction,
        "features":   features,
    }


@app.post("/weekly_predict")
def weekly_predict(data: InputData):
    """
    Produces meaningfully different predictions for Mon–Fri by:

    1. Varying weekday_num (0–4) so the model uses its own day-of-week weights.
    2. Applying realistic daily AC/temperature usage profiles — not tiny fixed
       increments. Wednesday is the mid-week peak; Monday and Friday are lower.
    3. Keeping isWeekend = 0.0 for all five days.

    WHY the old version gave near-identical results:
      ac * (1 + i * 0.05) was only a 5–20% ramp. If the model's AC coefficient
      is small after normalization, those differences vanish in the output.
      Varying weekday_num AND using bigger realistic swings forces divergence.
    """
    weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"]

   
    day_profiles = [
        (0.75, -3.0),  
        (1.00,  0.0),  
        (1.30,  3.0),  
        (1.15,  1.5),   
        (0.85, -1.5),  
    ]

    results = {}
    for i, (day, (ac_scale, temp_delta)) in enumerate(zip(weekdays, day_profiles)):
        ac_val   = max(0.0, data.ac * ac_scale)
        temp_val = data.temp + temp_delta
        ac_val *= (1 + [0.0, 0.05, 0.2, 0.1, -0.05][i])
        temp_val += [0, 1, 3, 2, -1][i]

        overrides = {
            "Fridge":                data.fridge,
            "Air conditioning [kW]": ac_val,
            "temperature":           temp_val,
            "weekday_num":           float(i),   # 0 = Mon … 4 = Fri
            "isWeekend":             0.0,
        }
        results[day] = run_model(overrides)

    log.info(f"Weekly predictions: {results}")
    return results


# ── Health check ────
@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_features": len(MODEL_FEATURES),
        "sample_prediction": run_model({
            "Fridge":                0.5,
            "Air conditioning [kW]": 1.5,
            "temperature":           28.0,
        }),
    }