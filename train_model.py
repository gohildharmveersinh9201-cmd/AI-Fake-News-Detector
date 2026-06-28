import pandas as pd
import pickle
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import PassiveAggressiveClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

print("Loading dataset...")
df = pd.read_csv(os.path.join(BASE_DIR, "dataset", "news.csv"))
df.dropna(inplace=True)

X = df["text"]
y = df["label"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print("Vectorizing text with TF-IDF...")
vectorizer = TfidfVectorizer(stop_words="english", max_df=0.7, ngram_range=(1, 2))
X_train_tfidf = vectorizer.fit_transform(X_train)
X_test_tfidf = vectorizer.transform(X_test)

print("Training Passive Aggressive Classifier...")
model = PassiveAggressiveClassifier(max_iter=50, random_state=42)
model.fit(X_train_tfidf, y_train)

y_pred = model.predict(X_test_tfidf)
accuracy = accuracy_score(y_test, y_pred)

print(f"\nModel Accuracy: {accuracy * 100:.2f}%")
print("\nClassification Report:")
print(classification_report(y_test, y_pred))
print("Confusion Matrix:")
print(confusion_matrix(y_test, y_pred))

model_path = os.path.join(BASE_DIR, "model", "model.pkl")
vec_path   = os.path.join(BASE_DIR, "model", "vectorizer.pkl")
with open(model_path, "wb") as f:
    pickle.dump(model, f)
with open(vec_path, "wb") as f:
    pickle.dump(vectorizer, f)

print(f"\nModel saved to: {model_path}")
print(f"Vectorizer saved to: {vec_path}")
