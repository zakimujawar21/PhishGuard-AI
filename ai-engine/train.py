
from pathlib import Path
from urllib.parse import urlsplit
import sys

import joblib
import pandas as pd
import tldextract

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import GroupShuffleSplit
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# Project paths
BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "dataset" / "urls.csv"
MODEL_DIR = BASE_DIR / "models"

EXISTING_MODEL_PATH = MODEL_DIR / "phishing_model.pkl"
CANDIDATE_MODEL_PATH = MODEL_DIR / "phishing_model_candidate.pkl"

# Import the same feature extractor used by app.py
sys.path.insert(0, str(BASE_DIR))

from src.feature_extraction import extract_dataset_features

# Use the bundled public suffix list without requiring a network request
extract_domain = tldextract.TLDExtract(suffix_list_urls=())


def get_domain_group(url):
    """Return the registered domain used for grouping URLs."""

    try:
        parsed = urlsplit(
            url if "://" in url else "http://" + url
        )

        hostname = (parsed.hostname or "").lower().strip(".")

        if not hostname:
            return str(url)

        result = extract_domain(hostname)

        if result.domain and result.suffix:
            return f"{result.domain}.{result.suffix}"

        # Fallback for IP addresses and unusual hostnames
        return hostname

    except Exception:
        return str(url)


def create_group_split(X, y, groups):
    """Find a domain-based split with a reasonable class balance."""

    splitter = GroupShuffleSplit(
        n_splits=200,
        test_size=0.20,
        random_state=42
    )

    full_phishing_ratio = (y == 0).mean()
    best_split = None
    best_score = float("inf")

    for train_idx, test_idx in splitter.split(X, y, groups):

        y_train = y.iloc[train_idx]
        y_test = y.iloc[test_idx]

        if y_train.nunique() < 2 or y_test.nunique() < 2:
            continue

        test_ratio = len(test_idx) / len(X)
        test_phishing_ratio = (y_test == 0).mean()

        score = (
            abs(test_ratio - 0.20)
            + abs(test_phishing_ratio - full_phishing_ratio)
        )

        if score < best_score:
            best_score = score
            best_split = (train_idx, test_idx)

    if best_split is None:
        raise ValueError(
            "Could not create a suitable domain-based split. "
            "The dataset may not contain enough distinct domains "
            "with both classes represented."
        )

    return best_split


def evaluate_model(name, model, X_test, y_test):
    """Print metrics with special attention to false positives."""

    predictions = model.predict(X_test)

    matrix = confusion_matrix(
        y_test,
        predictions,
        labels=[0, 1]
    )

    # Matrix layout:
    # [[phishing predicted phishing, phishing predicted legitimate],
    #  [legitimate predicted phishing, legitimate predicted legitimate]]

    false_positives = int(matrix[1][0])
    actual_legitimate = int((y_test == 1).sum())

    false_positive_rate = (
        false_positives / actual_legitimate * 100
        if actual_legitimate else 0
    )

    print(f"\n========== {name} ==========")

    print(
        f"Accuracy: {accuracy_score(y_test, predictions) * 100:.4f}%"
    )

    print("\nClassification Report:")

    print(
        classification_report(
            y_test,
            predictions,
            labels=[0, 1],
            target_names=["Phishing", "Legitimate"],
            zero_division=0
        )
    )

    print("Confusion Matrix:")
    print(matrix)

    print(f"\nFalse Positives: {false_positives}")
    print(f"False Positive Rate: {false_positive_rate:.4f}%")

    return {
        "accuracy": accuracy_score(y_test, predictions),
        "false_positives": false_positives,
        "false_positive_rate": false_positive_rate
    }


def train_model():

    print("Loading dataset...")

    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found: {DATASET_PATH}"
        )

    data = pd.read_csv(DATASET_PATH)

    # Clean dataset
    data = data.dropna(subset=["URL", "ClassLabel"]).copy()

    data["ClassLabel"] = pd.to_numeric(
        data["ClassLabel"],
        errors="coerce"
    )

    data = data.dropna(subset=["ClassLabel"]).copy()
    data = data[data["ClassLabel"].isin([0, 1])].copy()

    data["URL"] = data["URL"].astype(str).str.strip()
    data = data[data["URL"] != ""].copy()

    data = data.drop_duplicates(subset=["URL"]).reset_index(drop=True)

    print(f"\nClean dataset records: {len(data)}")
    print("\nClass distribution:")
    print(data["ClassLabel"].value_counts())

    print("\nExtracting URL features...")

    X = extract_dataset_features(data["URL"]).fillna(0)
    y = data["ClassLabel"].astype(int)

    print(f"Features extracted: {X.shape[1]}")

    print("\nGrouping URLs by registered domain...")

    groups = data["URL"].apply(get_domain_group)

    print(f"Unique domain groups: {groups.nunique()}")

    train_idx, test_idx = create_group_split(X, y, groups)

    X_train = X.iloc[train_idx]
    X_test = X.iloc[test_idx]

    y_train = y.iloc[train_idx]
    y_test = y.iloc[test_idx]

    train_groups = set(groups.iloc[train_idx])
    test_groups = set(groups.iloc[test_idx])

    overlap = train_groups.intersection(test_groups)

    print("\nDomain-based split completed.")

    print(f"Training records: {len(X_train)}")
    print(f"Testing records: {len(X_test)}")
    print(f"Training domains: {len(train_groups)}")
    print(f"Testing domains: {len(test_groups)}")
    print(f"Overlapping domains: {len(overlap)}")

    if overlap:
        raise RuntimeError("Domain overlap detected. Stopping training.")

    print("\nTraining candidate Random Forest model...")

    candidate_model = RandomForestClassifier(
        n_estimators=150,
        random_state=42,
        class_weight="balanced",
        n_jobs=-1
    )

    candidate_model.fit(X_train, y_train)

    # Evaluate candidate model
    candidate_metrics = evaluate_model(
        "NEW CANDIDATE MODEL",
        candidate_model,
        X_test,
        y_test
    )

    # Evaluate existing model on the same unseen-domain test set
    if EXISTING_MODEL_PATH.exists():

        print("\nLoading existing model for comparison...")

        existing_model = joblib.load(EXISTING_MODEL_PATH)

        expected_features = getattr(
            existing_model,
            "feature_names_in_",
            None
        )

        if expected_features is not None:
            expected_features = list(expected_features)

            if set(expected_features) != set(X_test.columns):
                print(
                    "\nExisting model has different features. "
                    "Skipping its comparison."
                )
            else:
                existing_metrics = evaluate_model(
                    "EXISTING MODEL",
                    existing_model,
                    X_test[expected_features],
                    y_test
                )

        else:
            print(
                "\nExisting model does not expose feature names. "
                "Skipping comparison for safety."
            )

    else:
        print("\nExisting model not found. Skipping comparison.")

    # Save candidate separately. Never overwrite the existing model.
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    joblib.dump(candidate_model, CANDIDATE_MODEL_PATH)

    print("\n===================================")
    print("CANDIDATE TRAINING COMPLETED")
    print("===================================")

    print(f"Candidate saved at:\n{CANDIDATE_MODEL_PATH}")

    print("\nExisting production model was NOT replaced.")

    print("\nCandidate summary:")
    print(f"Accuracy: {candidate_metrics['accuracy'] * 100:.4f}%")
    print(f"False positives: {candidate_metrics['false_positives']}")
    print(
        f"False positive rate: "
        f"{candidate_metrics['false_positive_rate']:.4f}%"
    )


if __name__ == "__main__":
    train_model()
