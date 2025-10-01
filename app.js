const canvas = document.getElementById("view");
const ctx = canvas.getContext("2d");
const fieldTypeEl = document.getElementById("fieldType");
const countEl = document.getElementById("count");
const speedEl = document.getElementById("speed");
const resetBtn = document.getElementById("reset");
const statusEl = document.getElementById("status");

let particles = [];

function clampInt(v, min, max, fallback) {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function initParticles() {
  const n = clampInt(countEl.value, 80, 1000, 320);
  particles = Array.from({ length: n }, () => ({
    x: rand(0, canvas.width),
    y: rand(0, canvas.height),
    life: rand(200, 1000)
  }));
}

function field(x, y) {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const nx = (x - cx) / cx;
  const ny = (y - cy) / cy;
  const t = fieldTypeEl.value;

  if (t === "swirl") return { vx: -ny, vy: nx };
  if (t === "saddle") return { vx: nx, vy: -ny };
  if (t === "sink") return { vx: -nx, vy: -ny };
  return { vx: Math.sin(ny * 8), vy: Math.cos(nx * 8) };
}

function step() {
  ctx.fillStyle = "rgba(2,6,23,0.08)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const speed = Number(speedEl.value);

  for (const p of particles) {
    const prevX = p.x;
    const prevY = p.y;

    const f = field(p.x, p.y);
    p.x += f.vx * speed * 1.9;
    p.y += f.vy * speed * 1.9;

    p.life -= 1;
    if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height || p.life <= 0) {
      p.x = rand(0, canvas.width);
      p.y = rand(0, canvas.height);
      p.life = rand(200, 1000);
    }

    const hue = (Math.atan2(f.vy, f.vx) * 180) / Math.PI + 180;
    ctx.strokeStyle = `hsla(${hue}, 85%, 62%, 0.5)`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  statusEl.textContent = `Mode: ${fieldTypeEl.value} | Particles: ${particles.length}`;
  requestAnimationFrame(step);
}

[countEl, fieldTypeEl].forEach((el) => el.addEventListener("change", initParticles));
resetBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  initParticles();
});

ctx.fillStyle = "#020617";
ctx.fillRect(0, 0, canvas.width, canvas.height);
initParticles();
step();
