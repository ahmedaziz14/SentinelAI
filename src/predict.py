

import joblib
import numpy as np
import pandas as pd

from pathlib import Path



# 1. CHARGEMENT DU MODELE SAUVEGARDE


# Déterminer la racine du projet
PROJECT_ROOT = Path(__file__).resolve().parent.parent

# Chemin du modèle sauvegardé
MODEL_PATH = (
    PROJECT_ROOT
    / "models"
    / "sentinelai_random_forest.joblib"
)

# Vérifier l'existence du modèle
if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Modèle introuvable : {MODEL_PATH}"
    )

# Charger le bundle
bundle = joblib.load(MODEL_PATH)

# Récupérer les composants sauvegardés
model = bundle["model"]
preprocessor = bundle["preprocessor"]
threshold = bundle["threshold"]

features = bundle["features"]
numeric_features = bundle["numeric_features"]


# ============================================================
# 2. LIMITES DE VALIDATION DES CAPTEURS
# ============================================================

valid_ranges = {
    "Air temperature [K]": (295.3, 304.5),
    "Process temperature [K]": (305.7, 313.8),
    "Rotational speed [rpm]": (1168, 2886),
    "Torque [Nm]": (3.8, 76.6),
    "Tool wear [min]": (0, 253)
}


# ============================================================
# 3. FONCTION DE PREDICTION
# ============================================================

def predict_failure(X_new):

    # Vérifier le format des données
    if isinstance(X_new, dict):
        X_new = pd.DataFrame([X_new])

    if not isinstance(X_new, pd.DataFrame):
        raise TypeError(
            "X_new doit être un DataFrame ou un dictionnaire."
        )

    if X_new.empty:
        raise ValueError("Les données reçues sont vides.")

    # Vérifier les caractéristiques nécessaires
    missing_features = [
        col for col in features
        if col not in X_new.columns
    ]

    if missing_features:
        raise ValueError(
            f"Colonnes manquantes : {missing_features}"
        )

    # Sélectionner les caractéristiques attendues
    X_input = X_new[features].copy()

    # --------------------------------------------------------
    # A. Nettoyage de la variable Type
    # --------------------------------------------------------

    X_input["Type"] = (
        X_input["Type"]
        .astype("string")
        .str.strip()
        .str.upper()
        .replace({
            "LOW": "L",
            "MEDIUM": "M",
            "HIGH": "H"
        })
    )

    X_input["Type"] = X_input["Type"].astype(object)

    X_input["Type"] = X_input["Type"].where(
        X_input["Type"].isin(["L", "M", "H"]),
        np.nan
    )

    # --------------------------------------------------------
    # B. Conversion des variables numériques
    # --------------------------------------------------------

    for col in numeric_features:

        X_input[col] = pd.to_numeric(
            X_input[col]
            .astype("string")
            .str.strip()
            .str.replace(",", ".", regex=False),
            errors="coerce"
        ).astype("float64")

    # --------------------------------------------------------
    # C. Vérification des limites des capteurs
    # --------------------------------------------------------

    for col, (minimum, maximum) in valid_ranges.items():

        invalid_values = ~X_input[col].between(
            minimum,
            maximum
        )

        X_input.loc[invalid_values, col] = np.nan

    # --------------------------------------------------------
    # D. Prétraitement des données
    # --------------------------------------------------------

    X_processed = preprocessor.transform(X_input)

    # --------------------------------------------------------
    # E. Calcul des probabilités
    # --------------------------------------------------------

    probabilities = model.predict_proba(
        X_processed
    )[:, 1]

    

    predictions = (
        probabilities >= threshold
    ).astype(int)

    
    results = pd.DataFrame({

        "Failure Probability": probabilities,

        "Prediction": predictions,

        "Prediction Label": np.where(
            predictions == 1,
            "Failure",
            "No Failure"
        )

    }, index=X_input.index)

    return results



MODEL_INFO = {
    "Model": bundle["model_name"],
    "Threshold": threshold,
    "Features": features
}