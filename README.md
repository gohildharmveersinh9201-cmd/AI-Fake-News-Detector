# FakeShield AI — Fake News Detector

An internship-level machine learning web application that detects whether a news article is **REAL** or **FAKE** using NLP and a trained classifier.

---

## Project Structure

```
AI-Fake-News-Detector/
├── app.py               ← Flask web server + prediction API
├── train_model.py       ← Train and save the ML model
├── requirements.txt     ← Python dependencies
├── history.csv          ← Auto-created log of all predictions
│
├── dataset/
│   └── news.csv         ← Labelled dataset (REAL / FAKE)
│
├── model/
│   ├── model.pkl        ← Trained Passive Aggressive Classifier
│   └── vectorizer.pkl   ← Fitted TF-IDF Vectorizer
│
├── static/
│   ├── css/style.css    ← Dark theme UI styles
│   └── js/script.js     ← Frontend logic (fetch API, result rendering)
│
└── templates/
    └── index.html       ← Main web interface
```

---

## How to Run

### 1. Install dependencies

```bash
pip install -r requirements.txt
```

### 2. Train the model

```bash
python train_model.py
```

This reads `dataset/news.csv`, trains a TF-IDF + Passive Aggressive Classifier, and saves `model.pkl` and `vectorizer.pkl` inside the `model/` folder.

### 3. Start the web app

```bash
python app.py
```

Open your browser at **http://127.0.0.1:5000**

---

## How It Works

| Step | Component | Detail |
|------|-----------|--------|
| 1 | Text input | User pastes any news headline or article |
| 2 | TF-IDF Vectoriser | Converts text to numerical features using unigrams + bigrams |
| 3 | Passive Aggressive Classifier | Online learning classifier trained on labelled news data |
| 4 | Confidence score | Derived from the model's decision function margin |
| 5 | History logging | Every prediction saved to `history.csv` |

---

## Model Performance

- **Algorithm:** Passive Aggressive Classifier (scikit-learn)
- **Features:** TF-IDF with `ngram_range=(1,2)`, English stop words removed
- **Accuracy:** ~95% on the test split

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Serve main web UI |
| `/predict` | POST | Predict REAL or FAKE from JSON `{ "text": "..." }` |
| `/history` | GET | Return last 10 predictions as JSON |
| `/stats` | GET | Return total / fake / real counts |

### Example API call

```bash
curl -X POST http://127.0.0.1:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"text": "Scientists confirm new vaccine is 95% effective in trials"}'
```

---

## Extending the Project

- **Replace the dataset** with a larger corpus (e.g. ISOT Fake News Dataset from Kaggle)
- **Swap the model** for Logistic Regression, Random Forest, or a BERT fine-tune
- **Add URL scraping** so users can paste a news link instead of text
- **Deploy to Render / Railway** using `gunicorn app:app`

---

## Tech Stack

- **Backend:** Python 3.10+, Flask
- **ML:** scikit-learn (TF-IDF + Passive Aggressive Classifier)
- **Frontend:** Vanilla HTML/CSS/JS (dark theme, responsive)
- **Storage:** CSV-based history log

---

*Built as part of an AI / Data Science internship project.*
