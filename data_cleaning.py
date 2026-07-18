import pandas as pd

# Load dataset
df = pd.read_csv("dataset/dataset.csv", sep=";")

print("Original Shape:", df.shape)

# Fill missing values
for column in df.columns:
    if df[column].dtype == "object":
        # Fill text columns
        df[column] = df[column].fillna("Unknown")
    else:
        # Fill numeric columns
        df[column] = df[column].fillna(0)

print("\nMissing Values After Filling:")
print(df.isnull().sum().sum())

# Save cleaned dataset
df.to_csv("dataset/cleaned_dataset.csv", index=False)

print("\n✅ Cleaned dataset saved successfully!")
print("Final Shape:", df.shape)