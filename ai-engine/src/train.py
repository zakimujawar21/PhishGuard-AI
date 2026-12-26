
from pathlib import Path
import sys
import joblib
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score

# Import feature extractor
sys.path.append(str(Path(__file__).resolve().parent))

from feature_extraction import extract_dataset_features


BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "dataset" / "urls.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_PATH = MODEL_DIR / "phishing_model.pkl"


def train_model():

    print("Loading dataset...")

    data = pd.read_csv(DATASET_PATH)

    # Clean missing values and invalid labels
    data = data.dropna(subset=["URL", "ClassLabel"]).copy()
    data = data[data["ClassLabel"].isin([0, 1])].copy()

    # Remove exact duplicate URLs before splitting
    data = data.drop_duplicates(subset=["URL"]).copy()

    print(f"Clean dataset records: {len(data)}")
    print("\nClass distribution:")
    print(data["ClassLabel"].value_counts())

    # Extract URL features
    print("\nExtracting URL features...")

    X = extract_dataset_features(data["URL"])
    y = data["ClassLabel"].astype(int)

    X = X.fillna(0)

    print(f"Features extracted: {X.shape[1]}")

    # Split dataset
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    print(f"\nTraining records: {len(X_train)}")
    print(f"Testing records: {len(X_test)}")

    print("\nTraining Random Forest model...")

    model = RandomForestClassifier(
        n_estimators=150,
        random_state=42,
        class_weight="balanced",
        n_jobs=-1
    )

    model.fit(X_train, y_train)

    # Evaluate model
    predictions = model.predict(X_test)

    print("\nAccuracy:")
    print(f"{accuracy_score(y_test, predictions) * 100:.4f}%")

    print("\nClassification Report:")
    print(classification_report(
        y_test,
        predictions,
        labels=[0, 1],
        target_names=["Phishing", "Legitimate"],
        zero_division=0
    ))

    print("\nConfusion Matrix:")
    print(confusion_matrix(
        y_test,
        predictions,
        labels=[0, 1]
    ))

    # Save trained model
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)

    print("\nModel training completed!")
    print(f"Model saved at: {MODEL_PATH}")


if __name__ == "__main__":
    train_model()
