const choices = document.querySelectorAll("[data-response]");
const status = document.querySelector("#rsvp-status");

for (const choice of choices) {
  choice.addEventListener("click", () => {
    for (const option of choices) {
      option.setAttribute("aria-pressed", String(option === choice));
    }
    status.textContent = `Preview selected: ${choice.textContent}. No response was sent.`;
  });
}
