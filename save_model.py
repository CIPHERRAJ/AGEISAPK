import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier

# Load dataset
df = pd.read_csv("dataset/cleaned_dataset.csv")

# Convert LABEL to numeric
df["LABEL"] = df["LABEL"].map({
    "benignware": 0,
    "malware": 1
})

# Keep only permission columns
permission_cols = [col for col in df.columns if col.startswith("android.permission.")]
permission_cols.append("LABEL")

df = df[permission_cols]

# Features and Target
X = df.drop("LABEL", axis=1)
y = df["LABEL"]

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42
)

# Train model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

model.fit(X_train, y_train)

# Save the trained model
joblib.dump(model, "model/malware_detector.pkl")

print("✅ Model saved successfully!")