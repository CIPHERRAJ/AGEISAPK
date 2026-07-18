import pandas as pd
import joblib

# Load the same cleaned dataset used for training
df = pd.read_csv("../dataset/cleaned_dataset.csv")

# Select the exact permission columns used by train_model.py
permission_cols = [
    col for col in df.columns
    if col.startswith("android.permission.")
]

# Save the exact permission feature names and order
joblib.dump(
    permission_cols,
    "../model/feature_list.pkl"
)

print("✅ Feature list created successfully!")
print("Total permission features:", len(permission_cols))
print("Saved to: model/feature_list.pkl")