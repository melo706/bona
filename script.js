const STORAGE_KEY = "bondu_waitlist_entries_v1";

const form = document.getElementById("waitlist-form");
const messageEl = document.getElementById("form-message");
const countEl = document.getElementById("entry-count");
const downloadBtn = document.getElementById("download-csv");
const clearBtn = document.getElementById("clear-local");

function getEntries() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function setEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  renderCount();
}

function renderCount() {
  const count = getEntries().length;
  countEl.textContent = `${count} local entr${count === 1 ? "y" : "ies"} saved in this browser.`;
}

function toCSV(rows) {
  const headers = ["timestamp", "email", "q1_age_group", "q2_subject", "q3_price", "q4_priority", "q5_deposit"];
  const escape = (value = "") => `"${String(value).replaceAll('"', '""')}"`;
  const lines = [headers.join(",")];

  rows.forEach((row) => {
    lines.push([
      row.timestamp,
      row.email,
      row.q1,
      row.q2,
      row.q3,
      row.q4,
      row.q5,
    ].map(escape).join(","));
  });

  return lines.join("\n");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const email = (formData.get("email") || "").toString().trim().toLowerCase();

  if (!email) {
    messageEl.textContent = "Email is required. / E-Mail ist erforderlich.";
    return;
  }

  const entry = {
    timestamp: new Date().toISOString(),
    email,
    q1: formData.get("q1") || "",
    q2: formData.get("q2") || "",
    q3: formData.get("q3") || "",
    q4: formData.get("q4") || "",
    q5: formData.get("q5") || "",
  };

  const entries = getEntries();
  entries.push(entry);
  setEntries(entries);

  form.reset();
  messageEl.textContent = "You're on the waitlist! Danke — you are signed up.";
});

downloadBtn.addEventListener("click", () => {
  const entries = getEntries();
  if (!entries.length) {
    messageEl.textContent = "No entries to export yet.";
    return;
  }

  const blob = new Blob([toCSV(entries)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "bondu-waitlist.csv";
  a.click();
  URL.revokeObjectURL(url);
  messageEl.textContent = "CSV downloaded.";
});

clearBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderCount();
  messageEl.textContent = "Local entries cleared.";
});

renderCount();
