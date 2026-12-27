
from pathlib import Path
import joblib
import pandas as pd

from src.feature_extraction import extract_features

BASE_DIR = Path(__file__).resolve().parent
# MODEL_PATH = BASE_DIR / "models" / "phishing_model.pkl"

MODEL_PATH = BASE_DIR / "models" / "phishing_model_candidate.pkl"

model = joblib.load(MODEL_PATH)

test_urls = [
    "https://accountwalaclasses.in/",
    "https://www.google.com/",
    "https://www.wikipedia.org/",
    "https://www.microsoft.com/"
]

print("\nPHISHGUARD AI - URL DIAGNOSTICS")
print("=" * 60)

for url in test_urls:
    features = extract_features(url)

    input_data = pd.DataFrame([features])
    input_data = input_data[list(model.feature_names_in_)]

    prediction = int(model.predict(input_data)[0])
    probabilities = model.predict_proba(input_data)[0]

    print(f"\nURL: {url}")
    print("Prediction:", prediction)
    print("Phishing probability:", round(float(probabilities[0]) * 100, 2), "%")
    print("Legitimate probability:", round(float(probabilities[1]) * 100, 2), "%")

    print("Extracted features:")
    for name, value in features.items():
        print(f"  {name}: {value}")

    print("-" * 60)




print("\nTOP 10 MODEL FEATURES")
print("=" * 60)

importance = pd.DataFrame({
    "Feature": model.feature_names_in_,
    "Importance": model.feature_importances_
})

importance = importance.sort_values(
    by="Importance",
    ascending=False
)

print(importance.head(10).to_string(index=False))




print("\nDATASET CLASS DISTRIBUTION")
print("=" * 60)

BASE_DATASET = BASE_DIR / "dataset" / "urls.csv"

dataset = pd.read_csv(BASE_DATASET)

print(dataset["ClassLabel"].value_counts())

print("\nLEGITIMATE URL EXAMPLES")
print("=" * 60)

legitimate_urls = dataset[
    dataset["ClassLabel"] == 1
]["URL"]

print(legitimate_urls.head(15).to_string(index=False))



print("\nPATH LENGTH COMPARISON")
print("=" * 60)

from src.feature_extraction import extract_features

dataset = dataset.dropna(subset=["URL", "ClassLabel"]).copy()

dataset["path_length"] = dataset["URL"].apply(
    lambda url: extract_features(url)["path_length"]
)

print("\nPhishing URLs (0):")
print(
    dataset[dataset["ClassLabel"] == 0]["path_length"]
    .describe()
)

print("\nLegitimate URLs (1):")
print(
    dataset[dataset["ClassLabel"] == 1]["path_length"]
    .describe()
)

print("\nClient URL path length:")
print(extract_features("https://accountwalaclasses.in/")["path_length"])




print("\nRANDOM FOREST TREE VOTES")
print("=" * 60)

client_url = "https://accountwalaclasses.in/"

features = extract_features(client_url)
input_data = pd.DataFrame([features])
input_data = input_data[list(model.feature_names_in_)]

tree_predictions = [
    int(tree.predict(input_data)[0])
    for tree in model.estimators_
]

phishing_votes = tree_predictions.count(0)
legitimate_votes = tree_predictions.count(1)

print("Total trees:", len(tree_predictions))
print("Phishing votes:", phishing_votes)
print("Legitimate votes:", legitimate_votes)

print(
    "Phishing vote percentage:",
    round(phishing_votes / len(tree_predictions) * 100, 2),
    "%"
)
