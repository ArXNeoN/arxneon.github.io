import { freeSlots, readInterval, toClock } from "./open-slots.mjs";

const form = document.querySelector("#schedule");
const list = document.querySelector("#slots");
const summary = document.querySelector("#summary");
const error = document.querySelector("#error");

function calculate() {
  const data = new FormData(form);
  list.replaceChildren();
  summary.textContent = "";
  error.hidden = true;
  try {
    const workingHours = readInterval(`${data.get("start")}-${data.get("end")}`);
    const bookings = data.get("bookings").split(/\r?\n/).flatMap((line, index) => {
      if (!line.trim()) return [];
      try {
        return [readInterval(line)];
      } catch (invalid) {
        throw new Error(`Busy times, line ${index + 1}. ${invalid.message}`);
      }
    });
    const gaps = freeSlots(workingHours, bookings, Number(data.get("minimum")));
    const total = gaps.reduce((sum, [start, end]) => sum + end - start, 0);
    summary.textContent = gaps.length
      ? `${gaps.length} ${gaps.length === 1 ? "slot" : "slots"} · ${total} minutes available`
      : "No gaps meet your minimum duration.";
    for (const [start, end] of gaps) {
      const row = document.createElement("li");
      const range = document.createElement("strong");
      const duration = document.createElement("span");
      range.textContent = `${toClock(start)} – ${toClock(end)}`;
      duration.textContent = `${end - start} min`;
      row.append(range, duration);
      list.append(row);
    }
  } catch (invalid) {
    error.textContent = invalid.message;
    error.hidden = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  calculate();
});
form.addEventListener("reset", () => setTimeout(calculate, 0));
calculate();
