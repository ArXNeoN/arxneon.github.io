const terminal = document.querySelector("#terminal");
const form = document.querySelector("#terminal-form");
const commandInput = document.querySelector("#command");
const output = document.querySelector("#terminal-output");

document.querySelectorAll("[data-terminal]").forEach((button) => {
  button.addEventListener("click", () => {
    terminal.showModal();
    commandInput.focus();
  });
});
document.querySelector("[data-close]").addEventListener("click", () => terminal.close());

const responses = new Map([
  ["help", "help · whoami · ls · open tracker · open game · open logtally · open csv · open wedding · open birthday · clear"],
  ["whoami", "Mert K. — Web developer"],
  ["ls", "tracker/    game/    logtally/    csv/    wedding/    birthday/"]
]);
const demos = new Map([
  ["open tracker", "https://mertk-freelance-tracker.okul-test-5130.chatgpt.site/"],
  ["open game", "signal-drift.html"],
  ["open logtally", "logtally.html"],
  ["open csv", "csv.html"],
  ["open wedding", "wedding.html"],
  ["open birthday", "birthday.html"]
]);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = commandInput.value.trim();
  const command = input.toLowerCase().replace(/\s+/g, " ");
  commandInput.value = "";
  if (!command) return;
  if (demos.has(command)) {
    window.location.href = demos.get(command);
    return;
  }
  if (command === "clear") {
    output.textContent = "";
    return;
  }
  const response = responses.get(command) ?? "Unknown command. Type help.";
  const history = output.textContent.split("\n").slice(-22).join("\n");
  output.textContent = history + "\n$ " + input + "\n" + response;
  output.scrollTop = output.scrollHeight;
});
