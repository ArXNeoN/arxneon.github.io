// Smooth scroll + subtle highlight on RSVP preview section (no guest data collected)
document.addEventListener("DOMContentLoaded", () => {
  const rsvpCard = document.querySelector(".rsvp-preview-card");
  const rsvpLinks = document.querySelectorAll('a[href="#katilim"]');

  rsvpLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.getElementById("katilim");
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });

      if (rsvpCard) {
        rsvpCard.classList.remove("is-highlighted");
        // Trigger reflow so repeat clicks re-apply the subtle focus ring
        void rsvpCard.offsetWidth;
        rsvpCard.classList.add("is-highlighted");
        window.setTimeout(() => {
          rsvpCard.classList.remove("is-highlighted");
        }, 1600);
      }
    });
  });
});
