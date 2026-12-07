const progress = document.querySelector(".reading-progress");
const footer = document.querySelector(".desktop-footer");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let queued = false;
let reachedBottom = false;

function updateScroll() {
  queued = false;
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = limit > 0 ? Math.min(1, Math.max(0, window.scrollY / limit)) : 0;
  progress.style.setProperty("--progress", fraction);
  const atBottom = limit > 0 && fraction >= 0.99;
  if (atBottom && !reachedBottom && !reducedMotion.matches) {
    footer.classList.remove("arrived");
    requestAnimationFrame(() => {
      if (reachedBottom) footer.classList.add("arrived");
    });
  } else if (!atBottom) {
    footer.classList.remove("arrived");
  }
  reachedBottom = atBottom;
}

function requestUpdate() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(updateScroll);
}

window.addEventListener("scroll", requestUpdate, { passive: true });
window.addEventListener("resize", requestUpdate);
updateScroll();

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("waiting");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  for (const item of document.querySelectorAll(".reveal")) {
    if (item.getBoundingClientRect().top < window.innerHeight) continue;
    item.classList.add("waiting");
    observer.observe(item);
  }
}
