from flask import Flask, render_template, request, jsonify
import pickle
import os
import csv
from datetime import datetime

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "model.pkl")
VEC_PATH   = os.path.join(BASE_DIR, "model", "vectorizer.pkl")
HISTORY_PATH = os.path.join(BASE_DIR, "history.csv")

with open(MODEL_PATH, "rb") as f:
    model = pickle.load(f)
with open(VEC_PATH, "rb") as f:
    vectorizer = pickle.load(f)

if not os.path.exists(HISTORY_PATH):
    with open(HISTORY_PATH, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["timestamp", "news_text", "prediction", "confidence"])


def save_history(text, prediction, confidence):
    with open(HISTORY_PATH, "a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([
            datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            text[:200],
            prediction,
            f"{confidence:.2f}"
        ])


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    news_text = data.get("text", "").strip()

    if not news_text:
        return jsonify({"error": "No text provided"}), 400

    if len(news_text) < 20:
        return jsonify({"error": "Please enter a longer news article or headline"}), 400

    vec = vectorizer.transform([news_text])
    prediction = model.predict(vec)[0]

    decision_scores = model.decision_function(vec)[0]
    import numpy as np
    confidence = float(np.abs(decision_scores) / (np.abs(decision_scores) + 1) * 100)
    confidence = min(max(confidence, 55.0), 99.0)

    save_history(news_text, prediction, confidence)

    return jsonify({
        "prediction": prediction,
        "confidence": round(confidence, 1),
        "text_length": len(news_text.split())
    })


@app.route("/history")
def get_history():
    history = []
    if os.path.exists(HISTORY_PATH):
        with open(HISTORY_PATH, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            rows = list(reader)
            for row in reversed(rows[-10:]):
                history.append(row)
    return jsonify(history)


@app.route("/stats")
def get_stats():
    total = fake_count = real_count = 0
    if os.path.exists(HISTORY_PATH):
        with open(HISTORY_PATH, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                total += 1
                if row["prediction"] == "FAKE":
                    fake_count += 1
                else:
                    real_count += 1
    return jsonify({
        "total": total,
        "fake": fake_count,
        "real": real_count
    })


if __name__ == "__main__":
    app.run(debug=True)
