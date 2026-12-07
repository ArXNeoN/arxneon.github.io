import { cleanCSV, encodeCSV } from "./format.js";

const input = document.querySelector("#input");
const file = document.querySelector("#file");
const download = document.querySelector("#download");
const status = document.querySelector("#status");
const preview = document.querySelector("#preview");
let result = [];

function resetPreview() {
  result = [];
  download.disabled = true;
  preview.replaceChildren();
  status.textContent = "";
}

function showPreview() {
  resetPreview();
  try {
    const { rows, blank, duplicate } = cleanCSV(input.value);
    if (!rows.length) {
      status.textContent = "Add a CSV or load the example to get started.";
      return;
    }
    result = rows;
    const table = document.createElement("table");
    const header = table.createTHead().insertRow();
    for (const label of rows[0]) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = label;
      header.append(th);
    }
    const body = table.createTBody();
    for (const row of rows.slice(1, 26)) {
      const tr = body.insertRow();
      for (const cell of row) tr.insertCell().textContent = cell;
    }
    preview.append(table);
    status.textContent = `${rows.length - 1} data rows · ${blank} blank removed · ${duplicate} duplicates removed` +
      (rows.length > 26 ? " · showing the first 25 data rows" : "");
    download.disabled = false;
  } catch (error) {
    status.textContent = error.message;
  }
}

input.addEventListener("input", resetPreview);
document.querySelector("#clean").addEventListener("click", showPreview);
document.querySelector("#sample").addEventListener("click", () => {
  input.value = 'name,email,city\n Ada ,ada@example.com,London\n, ,\nDeniz,deniz@example.com,Istanbul\nAda,ada@example.com,London\nSam,sam@example.com,"Austin, TX"';
  showPreview();
});
file.addEventListener("change", async () => {
  const selected = file.files[0];
  if (!selected) return;
  file.value = "";
  if (selected.size > 2_000_000) {
    status.textContent = "Choose a CSV smaller than 2 MB.";
    return;
  }
  try {
    input.value = await selected.text();
    showPreview();
  } catch {
    status.textContent = "Could not read this file.";
  }
});
download.addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob(["\uFEFF", encodeCSV(result)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "cleaned.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
