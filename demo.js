import { createReport, formatReport } from "./analyze.js";

const form = document.querySelector("#analyze-form");
const logs = document.querySelector("#logs");
const result = document.querySelector("#result");
const minimum = document.querySelector("#status-filter");
const limit = document.querySelector("#route-limit");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const collector = createReport({ minStatus: minimum.valueAsNumber, top: limit.valueAsNumber });
  for (const line of logs.value.split(/\r?\n/)) collector.add(line);
  result.textContent = formatReport(collector.finish());
});

document.querySelector("#load-sample").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    const response = await fetch("sample.jsonl");
    if (!response.ok) throw new Error("Sample unavailable");
    logs.value = await response.text();
    form.requestSubmit();
  } catch {
    result.textContent = "Could not load the sample. You can still paste your own log lines.";
  } finally {
    button.disabled = false;
  }
});
