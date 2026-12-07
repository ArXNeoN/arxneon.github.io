const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const width = canvas.width;
const height = canvas.height;
const topRail = 24;
const bottomRail = height - 24;
const radius = 13;
const shipX = 145;
const gateWidth = 42;
const overlay = document.getElementById("overlay");
const start = document.getElementById("start");
const pause = document.getElementById("pause");
const flip = document.getElementById("flip");
const scoreText = document.getElementById("score");
const bestText = document.getElementById("best");
const status = document.getElementById("status");
let best = 0;
try {
  best = Math.max(0, Number(localStorage.getItem("signal-drift-best")) || 0);
} catch {}
bestText.textContent = best;

let mode = "ready";
let y = height / 2;
let velocity = 0;
let gravity = 1;
let drift = 0;
let score = 0;
let gates = [];
let nextGate = 0;
let last = 0;
const backdrop = ctx.createLinearGradient(0, 0, 0, height);
backdrop.addColorStop(0, "#0c122b");
backdrop.addColorStop(.55, "#132443");
backdrop.addColorStop(1, "#0b1523");

function newRun() {
  y = height / 2;
  velocity = 0;
  gravity = 1;
  drift = 0;
  score = 0;
  gates = [];
  nextGate = .9;
  scoreText.textContent = score;
  setMode("playing");
}

function setMode(value) {
  mode = value;
  overlay.hidden = value === "playing";
  flip.disabled = value !== "playing";
  pause.disabled = value === "ready" || value === "over";
  pause.textContent = value === "paused" ? "Resume" : "Pause";
  if (value === "paused") {
    document.getElementById("state-title").textContent = "Flight paused";
    start.textContent = "Resume";
  }
  if (value === "over") {
    document.getElementById("state-title").textContent = `Run complete · ${score}`;
    start.textContent = "Fly again";
    status.textContent = `Final score ${score}. Best ${best}.`;
  }
  if (value === "playing") status.textContent = "Flight active";
}

function reverse() {
  if (mode !== "playing") return;
  gravity *= -1;
  velocity = gravity * 145;
}

function update(dt) {
  const speed = 210 + Math.min(score, 20) * 6;
  velocity = Math.max(-275, Math.min(275, velocity + gravity * 610 * dt));
  y += velocity * dt;
  if (y - radius < topRail || y + radius > bottomRail) {
    y = Math.max(topRail + radius, Math.min(bottomRail - radius, y));
    velocity = 0;
  }
  drift += speed * dt;
  nextGate -= dt;
  if (nextGate <= 0) {
    const gap = Math.max(130, 166 - score * 1.1);
    const middle = 113 + Math.random() * (height - 226);
    gates.push({ x: width, middle, gap, scored: false });
    nextGate = Math.max(1.25, 1.66 - score * .012);
  }
  for (const gate of gates) {
    gate.x -= speed * dt;
    if (shipX + radius > gate.x && shipX - radius < gate.x + gateWidth &&
        (y - radius < gate.middle - gate.gap / 2 || y + radius > gate.middle + gate.gap / 2)) {
      setMode("over");
      return;
    }
    if (!gate.scored && gate.x + gateWidth < shipX - radius) {
      gate.scored = true;
      score += 1;
      scoreText.textContent = score;
      if (score > best) {
        best = score;
        bestText.textContent = best;
        try { localStorage.setItem("signal-drift-best", String(best)); } catch {}
      }
    }
  }
  gates = gates.filter((gate) => gate.x + gateWidth > 0);
}

function draw() {
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#45638c42";
  ctx.lineWidth = 1;
  for (let x = -drift * .25 % 64; x < width; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, topRail); ctx.lineTo(x, bottomRail); ctx.stroke();
  }
  for (let line = 70; line < bottomRail; line += 47) {
    ctx.beginPath(); ctx.moveTo(0, line); ctx.lineTo(width, line); ctx.stroke();
  }
  ctx.fillStyle = "#37627e";
  ctx.fillRect(0, topRail - 4, width, 4);
  ctx.fillRect(0, bottomRail, width, 4);
  for (const gate of gates) {
    const upper = gate.middle - gate.gap / 2;
    const lower = gate.middle + gate.gap / 2;
    ctx.fillStyle = "#254355";
    ctx.fillRect(gate.x, topRail, gateWidth, upper - topRail);
    ctx.fillRect(gate.x, lower, gateWidth, bottomRail - lower);
    ctx.fillStyle = "#eead70";
    ctx.fillRect(gate.x, upper - 5, gateWidth, 5);
    ctx.fillRect(gate.x, lower, gateWidth, 5);
  }
  ctx.save();
  ctx.translate(shipX, y);
  ctx.rotate(velocity / 1100);
  ctx.fillStyle = "#89f5df";
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(4, 12); ctx.lineTo(-15, 10); ctx.lineTo(-19, 0);
  ctx.lineTo(-15, -10); ctx.lineTo(4, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#20324c";
  ctx.fillRect(0, -4, 8, 8);
  ctx.fillStyle = "#f2ce8a";
  ctx.fillRect(-24, -3, 5, 6);
  ctx.restore();
}

function frame(now) {
  const dt = Math.min(.032, (now - last) / 1000);
  last = now;
  if (mode === "playing") update(dt);
  draw();
  requestAnimationFrame(frame);
}

function launch() {
  if (mode === "paused") setMode("playing");
  else newRun();
}

start.addEventListener("click", launch);
flip.addEventListener("click", reverse);
canvas.addEventListener("pointerdown", reverse);
pause.addEventListener("click", () => setMode(mode === "playing" ? "paused" : "playing"));
window.addEventListener("keydown", (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
      event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement) return;
  if (event.code === "KeyP" && ["playing", "paused"].includes(mode)) {
    setMode(mode === "playing" ? "paused" : "playing");
  }
  if (!["Space", "ArrowUp"].includes(event.code)) return;
  event.preventDefault();
  if (mode === "playing") reverse();
  else launch();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "playing") setMode("paused");
});
requestAnimationFrame(frame);
