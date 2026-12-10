import { buildSchedule } from "./schedule.mjs";

const form = document.querySelector("#planner");
const results = document.querySelector("#results");
const summary = document.querySelector("#summary");
const rows = document.querySelector("#rows");
const numbers = new Intl.NumberFormat("en");

function render() {
  const values = new FormData(form);
  const attempts = Number(values.get("attempts"));
  const deadline = values.get("deadline");
  const plan = buildSchedule({
    attempts,
    initial: Number(values.get("initial")),
    cap: Number(values.get("cap")),
    deadline: deadline === "" ? undefined : Number(deadline)
  });
  const omitted = attempts - plan.length;
  summary.textContent = `${plan.length} of ${attempts} attempts · last start at ${numbers.format(plan.at(-1).elapsed)} s`;
  if (omitted > 0) summary.textContent += ` · ${omitted} beyond the deadline`;
  const longestWait = Math.max(1, ...plan.map(({ delay }) => delay));

  rows.replaceChildren();
  for (const { attempt, delay, elapsed } of plan) {
    const row = rows.insertRow();
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = attempt;
    row.append(label);
    const wait = row.insertCell();
    wait.textContent = `${numbers.format(delay)} s`;
    const bar = document.createElement("span");
    bar.className = "wait-bar";
    bar.setAttribute("aria-hidden", "true");
    bar.style.width = `${100 * delay / longestWait}%`;
    wait.append(bar);
    row.insertCell().textContent = `${numbers.format(elapsed)} s`;
  }
  results.hidden = false;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  render();
});
form.addEventListener("reset", () => setTimeout(render, 0));
render();
