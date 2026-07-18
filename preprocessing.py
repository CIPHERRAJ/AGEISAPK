import pandas as pd

# Load dataset
df = pd.read_csv("dataset/dataset.csv", sep=";")

# Basic information
print("Dataset Shape:", df.shape)

# Check missing values
print("\nMissing Values:")
print(df.isnull().sum())

# Check duplicate rows
print("\nDuplicate Rows:", df.duplicated().sum())

# Check label distribution
print("\nLabel Distribution:")
print(df["LABEL"].value_counts())