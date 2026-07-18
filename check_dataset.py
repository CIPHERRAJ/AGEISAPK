import pandas as pd

# Read CSV using semicolon separator
df = pd.read_csv("dataset/dataset.csv", sep=";")

print(df.head())
print("\nColumns:")
print(df.columns)

print("\nShape:")
print(df.shape)

print("\nInfo:")
print(df.info())