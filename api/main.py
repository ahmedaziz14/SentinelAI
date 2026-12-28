
# ============================================================
# SENTINELAI - FASTAPI BACKEND
# ============================================================

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel, Field, ConfigDict

from typing import Any

from pathlib import Path

import joblib
import pandas as pd

from src.predict import predict_failure, MODEL_INFO


# ============================================================
# 1. LOAD MODEL BUNDLE AND EVALUATION INFORMATION
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parent.parent

MODEL_PATH = (
    PROJECT_ROOT
    / "models"
    / "sentinelai_random_forest.joblib"
)

try:

    MODEL_BUNDLE = joblib.load(MODEL_PATH)

    print("SentinelAI model bundle loaded successfully.")

except Exception as error:

    raise RuntimeError(
        f"Unable to load model bundle: {MODEL_PATH}"
    ) from error


# ============================================================
# 2. INITIALIZE API
# ============================================================

app = FastAPI(
    title="SentinelAI API",
    description="Intelligent Predictive Maintenance API",
    version="1.0.0"
)


# ============================================================
# 3. CORS CONFIGURATION
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://sentinel-ai-dun-six.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)


# ============================================================
# 4. INPUT DATA STRUCTURE
# ============================================================

class MachineInput(BaseModel):

    Type: Any

    air_temperature: Any = Field(
        alias="Air temperature [K]"
    )

    process_temperature: Any = Field(
        alias="Process temperature [K]"
    )

    rotational_speed: Any = Field(
        alias="Rotational speed [rpm]"
    )

    torque: Any = Field(
        alias="Torque [Nm]"
    )

    tool_wear: Any = Field(
        alias="Tool wear [min]"
    )

    model_config = ConfigDict(
        populate_by_name=True,
        extra="forbid"
    )


# ============================================================
# 5. PREDICTION RESPONSE STRUCTURE
# ============================================================

class PredictionResponse(BaseModel):

    model: str
    threshold: float
    failure_probability: float
    prediction: int
    prediction_label: str


# ============================================================
# 6. MAIN ROUTE
# ============================================================

@app.get("/")
def home():

    return {
        "message": "Welcome to SentinelAI API",
        "status": "running"
    }


# ============================================================
# 7. API HEALTH CHECK
# ============================================================

@app.get("/health")
def health_check():

    model_loaded = (
        MODEL_BUNDLE.get("model") is not None
        and MODEL_BUNDLE.get("preprocessor") is not None
    )

    return {
        "status": "healthy" if model_loaded else "unhealthy",
        "model_loaded": model_loaded,
        "model": MODEL_BUNDLE.get(
            "model_name",
            MODEL_INFO["Model"]
        )
    }


# ============================================================
# 8. COMPLETE MODEL INFORMATION
# ============================================================

@app.get("/model-info")
def model_information():

    try:

        return {

            # Model information
            "model": MODEL_BUNDLE["model_name"],

            "threshold": float(
                MODEL_BUNDLE["threshold"]
            ),

            "features": MODEL_BUNDLE["features"],

            "n_estimators": int(
                MODEL_BUNDLE["model"].n_estimators
            ),

            # Evaluation metrics
            "metrics": MODEL_BUNDLE["metrics"],

            # Confusion matrix
            "confusion_matrix": MODEL_BUNDLE["confusion_matrix"],

            # Feature importance
            "feature_importance": MODEL_BUNDLE["feature_importance"],

            # Evaluation configuration
            "evaluation": MODEL_BUNDLE["evaluation"]

        }

    except KeyError as error:

        raise HTTPException(
            status_code=500,
            detail=f"Missing information in model bundle: {error}"
        )


# ============================================================
# 9. PREDICTION ENDPOINT
# ============================================================

@app.post(
    "/predict",
    response_model=PredictionResponse
)
def predict_machine(machine: MachineInput):

    try:

        # Convert input data into a dictionary
        machine_data = machine.model_dump(
            by_alias=True
        )

        # Execute model prediction
        result = predict_failure(machine_data)

        # Retrieve first prediction
        prediction = result.iloc[0]

        # Build API response
        return PredictionResponse(

            model=MODEL_INFO["Model"],

            threshold=float(
                MODEL_INFO["Threshold"]
            ),

            failure_probability=float(
                prediction["Failure Probability"]
            ),

            prediction=int(
                prediction["Prediction"]
            ),

            prediction_label=str(
                prediction["Prediction Label"]
            )

        )

    except (ValueError, TypeError) as error:

        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Prediction error: {str(error)}"
        )
