const sampleTexts = [
  "Scientists discover new vaccine effective against multiple virus strains in clinical trials showing promising results",
  "SECRET government documents PROVE moon landing was staged in Hollywood studio exposed by whistleblower",
  "Central bank raises interest rates by quarter point to combat rising inflation according to officials",
  "MIRACLE CURE this one weird trick destroys cancer cells in 3 days doctors do not want you to know",
];

let sampleIndex = 0;

function loadSample() {
  const input = document.getElementById("news-input");
  input.value = sampleTexts[sampleIndex % sampleTexts.length];
  sampleIndex++;
  updateWordCount();
}

function clearInput() {
  document.getElementById("news-input").value = "";
  document.getElementById("result-section").classList.add("hidden");
  document.getElementById("error-msg").classList.add("hidden");
  updateWordCount();
}

function updateWordCount() {
  const text = document.getElementById("news-input").value.trim();
  const words = text ? text.split(/\s+/).length : 0;
  document.getElementById("word-count").textContent = words;
}

document.getElementById("news-input").addEventListener("input", updateWordCount);

document.getElementById("news-input").addEventListener("keydown", function (e) {
  if (e.ctrlKey && e.key === "Enter") detectNews();
});

async function detectNews() {
  const text = document.getElementById("news-input").value.trim();
  const resultSection = document.getElementById("result-section");
  const loader = document.getElementById("loader");
  const errorMsg = document.getElementById("error-msg");
  const btn = document.getElementById("detect-btn");

  resultSection.classList.add("hidden");
  errorMsg.classList.add("hidden");

  if (!text) {
    showError("Please paste a news headline or article first.");
    return;
  }

  loader.classList.remove("hidden");
  btn.disabled = true;
  btn.style.opacity = "0.6";

  try {
    const response = await fetch("/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    const data = await response.json();

    if (!response.ok) {
      showError(data.error || "Something went wrong. Please try again.");
      return;
    }

    showResult(data);
    loadStats();
    loadHistory();
  } catch (err) {
    showError("Network error. Make sure the Flask server is running.");
  } finally {
    loader.classList.add("hidden");
    btn.disabled = false;
    btn.style.opacity = "1";
  }
}

function showResult(data) {
  const { prediction, confidence } = data;
  const isFake = prediction === "FAKE";

  const resultSection = document.getElementById("result-section");
  const resultCard = document.getElementById("result-card");
  const resultIcon = document.getElementById("result-icon");
  const resultLabel = document.getElementById("result-label");
  const resultDesc = document.getElementById("result-desc");
  const confValue = document.getElementById("conf-value");
  const confBar = document.getElementById("conf-bar");

  resultCard.className = "result-card " + (isFake ? "is-fake" : "is-real");

  resultIcon.className = "result-icon " + (isFake ? "fake-icon" : "real-icon");
  resultIcon.textContent = isFake ? "⚠️" : "✅";

  resultLabel.className = "result-label " + (isFake ? "fake" : "real");
  resultLabel.textContent = isFake ? "FAKE NEWS" : "REAL NEWS";

  resultDesc.textContent = isFake
    ? "This content shows patterns commonly found in fabricated or misleading news."
    : "This content appears to match patterns found in credible, factual reporting.";

  confValue.textContent = confidence + "%";
  confValue.style.color = isFake ? "var(--fake-red)" : "var(--real-green)";

  confBar.className = "conf-bar " + (isFake ? "fake-bar" : "real-bar");
  confBar.style.width = "0%";
  setTimeout(() => { confBar.style.width = confidence + "%"; }, 50);

  resultSection.classList.remove("hidden");
  resultSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function showError(msg) {
  const el = document.getElementById("error-msg");
  el.textContent = "⚠ " + msg;
  el.classList.remove("hidden");
}

async function loadStats() {
  try {
    const res = await fetch("/stats");
    const data = await res.json();
    document.getElementById("stat-total").textContent = data.total;
    document.getElementById("stat-fake").textContent = data.fake;
    document.getElementById("stat-real").textContent = data.real;
  } catch (e) {}
}

async function loadHistory() {
  try {
    const res = await fetch("/history");
    const rows = await res.json();
    const list = document.getElementById("history-list");

    if (!rows.length) {
      list.innerHTML = '<p class="history-empty">No predictions yet. Analyse some news to see history here.</p>';
      return;
    }

    list.innerHTML = rows.map(row => `
      <div class="history-item">
        <div class="history-text">
          <strong>${escapeHtml(row.news_text.substring(0, 90))}${row.news_text.length > 90 ? "…" : ""}</strong>
          Confidence: ${parseFloat(row.confidence).toFixed(1)}%
        </div>
        <div class="history-meta">
          <span class="history-badge ${row.prediction === "FAKE" ? "fake" : "real"}">${row.prediction}</span>
          <span class="history-time">${row.timestamp}</span>
        </div>
      </div>
    `).join("");
  } catch (e) {}
}

function escapeHtml(text) {
  const d = document.createElement("div");
  d.appendChild(document.createTextNode(text));
  return d.innerHTML;
}

document.addEventListener("DOMContentLoaded", () => {
  loadStats();
  loadHistory();
});
